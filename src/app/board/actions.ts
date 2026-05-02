"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { draftReply } from "@/lib/board/gemini";
import { checkGate } from "@/lib/board/lanes";
import {
  findDoctor,
  findLead,
  getOrCreateSlots,
  getBoard,
  isSlotFree,
  mutateBoard,
  newId,
  resetBoardFile,
} from "@/lib/board/store";
import { buildConfirmationMessage, buildShortlistMessage } from "@/lib/board/prompts";
import type { AdvancePayload, Board, Doctor, LaneId, LeadSource, Message } from "@/lib/board/types";

function nowIso(): string {
  return new Date().toISOString();
}

async function deriveBaseUrl(): Promise<string> {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  try {
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host");
    const proto = h.get("x-forwarded-proto") ?? "http";
    if (host) return `${proto}://${host}`;
  } catch {
    // headers() is only callable inside a request scope; fallback.
  }
  return "http://localhost:3000";
}

export async function fetchBoard(): Promise<Board> {
  return getBoard();
}

export async function createLead(input: {
  patientName: string;
  phone: string;
  email?: string;
  city?: string;
  specialty?: string;
  concern: string;
  source: LeadSource;
  initialInboundMessage?: string;
}): Promise<{ board: Board; leadId: string }> {
  const newLeadId = newId("lead");
  const board = await mutateBoard(async (b) => {
    const patientInitiated = input.source === "direct_whatsapp";
    const messages: Message[] = [];
    if (patientInitiated && input.initialInboundMessage?.trim()) {
      messages.push({
        id: newId("msg"),
        direction: "inbound",
        body: input.initialInboundMessage.trim(),
        createdAt: nowIso(),
      });
    }
    b.leads.push({
      id: newLeadId,
      patientName: input.patientName.trim(),
      phone: input.phone.replace(/[^\d]/g, ""),
      email: input.email?.trim() || undefined,
      city: input.city?.trim() || undefined,
      specialty: input.specialty?.trim() || undefined,
      concern: input.concern.trim(),
      source: input.source,
      patientInitiated,
      lane: "new_inquiry",
      messages,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });
    return b;
  });
  revalidatePath("/board");
  revalidatePath("/board/patients");
  return { board, leadId: newLeadId };
}

export async function addInboundMessage(leadId: string, body: string): Promise<Board> {
  if (!body.trim()) throw new Error("Message body is empty.");
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);
    lead.messages.push({
      id: newId("msg"),
      direction: "inbound",
      body: body.trim(),
      createdAt: nowIso(),
    });
    lead.updatedAt = nowIso();
    return b;
  });
  revalidatePath("/board");
  return board;
}

export async function sendOutboundMessage(
  leadId: string,
  body: string,
  opts?: { aiGenerated?: boolean },
): Promise<Board> {
  if (!body.trim()) throw new Error("Message body is empty.");
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);
    lead.messages.push({
      id: newId("msg"),
      direction: "outbound",
      body: body.trim(),
      createdAt: nowIso(),
      aiGenerated: opts?.aiGenerated,
    });
    lead.updatedAt = nowIso();
    return b;
  });
  revalidatePath("/board");
  return board;
}

export async function draftAiReply(leadId: string): Promise<{ text: string; ok: boolean; note?: string }> {
  const board = await getBoard();
  const lead = findLead(board, leadId);
  return draftReply(lead);
}

// Pick up to 3 doctors whose department matches the lead's specialty (case-insensitive),
// build the WhatsApp shortlist message with a /book/<leadId> link, persist it on the lead.
export async function generateShortlistMessage(leadId: string): Promise<Board> {
  const baseUrl = await deriveBaseUrl();
  const bookingUrl = `${baseUrl}/book/${leadId}`;

  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);
    const wanted = (lead.specialty ?? "").trim().toLowerCase();
    const matches = b.doctors.filter((d) => d.department.trim().toLowerCase() === wanted);
    const shortlist = matches.slice(0, 3);
    if (shortlist.length === 0) {
      // Fall back to ANY 3 doctors so ops can still show the patient something.
      shortlist.push(...b.doctors.slice(0, 3));
    }
    lead.shortlistDoctorIds = shortlist.map((d) => d.id);
    lead.shortlistMessage = buildShortlistMessage(lead, shortlist, bookingUrl);
    lead.updatedAt = nowIso();
    return b;
  });
  revalidatePath("/board");
  return board;
}

// Mark the shortlist as sent and advance lane.
export async function markShortlistSent(leadId: string): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);
    if (!lead.shortlistDoctorIds?.length) {
      throw new Error("Generate the shortlist first.");
    }
    lead.shortlistSentAt = nowIso();
    if (lead.lane === "new_inquiry") lead.lane = "link_sent";
    lead.updatedAt = nowIso();
    return b;
  });
  revalidatePath("/board");
  return board;
}

// Patient picks a slot on /book/[leadId]. Hold the slot for 30 minutes,
// set lead.appointment, advance lane to booking_held.
export async function holdSlot(
  leadId: string,
  doctorId: string,
  slotStartsAt: string,
): Promise<{ board?: Board; error?: string }> {
  let error: string | undefined;
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);
    const doctor = findDoctor(b, doctorId);

    const allSlots = getOrCreateSlots(doctor);
    const slot = allSlots.find((s) => s.startsAt === slotStartsAt);
    if (!slot) {
      error = "That slot is no longer available.";
      return b;
    }
    if (!isSlotFree(slot)) {
      error = "That slot was just taken — please pick another.";
      return b;
    }

    // Persist slot list onto the doctor (in case it was generated lazily).
    doctor.slots = allSlots.map((s) =>
      s.startsAt === slotStartsAt
        ? { ...s, heldUntil: new Date(Date.now() + 30 * 60_000).toISOString() }
        : s,
    );
    doctor.updatedAt = nowIso();

    lead.selectedDoctorId = doctorId;
    lead.selectedSlotStartsAt = slotStartsAt;
    lead.appointment = {
      doctorName: doctor.name,
      specialty: doctor.department,
      scheduledFor: slotStartsAt,
      fee: doctor.consultationFee ?? "",
      patientConfirmed: true,
    };
    lead.payment = {
      ...(lead.payment ?? {}),
      razorpayLink: process.env.NEXT_PUBLIC_RAZORPAY_LINK ?? lead.payment?.razorpayLink,
      amount: doctor.consultationFee ?? lead.payment?.amount,
    };
    lead.lane = "booking_held";
    lead.updatedAt = nowIso();
    return b;
  });
  if (error) return { error };
  revalidatePath("/board");
  revalidatePath(`/book/${leadId}`);
  return { board };
}

// Ops marks payment received → finalize slot booking, regenerate confirmation message, advance lane.
// Designed to never throw on missing booking state (which can happen on Vercel
// after a cold start clears /tmp). The lead still advances; only the slot-booking
// bookkeeping is skipped when the data isn't there.
export async function confirmPaymentReceived(leadId: string): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);

    let matchedDoctor: Doctor | undefined;
    if (lead.selectedDoctorId && lead.selectedSlotStartsAt) {
      matchedDoctor = b.doctors.find((d) => d.id === lead.selectedDoctorId);
      if (matchedDoctor) {
        const allSlots = getOrCreateSlots(matchedDoctor);
        matchedDoctor.slots = allSlots.map((s) =>
          s.startsAt === lead.selectedSlotStartsAt
            ? { ...s, heldUntil: undefined, bookedByLeadId: lead.id }
            : s,
        );
        matchedDoctor.updatedAt = nowIso();
      }
    }

    lead.payment = { ...(lead.payment ?? {}), receivedAt: nowIso() };
    lead.confirmationMessage = buildConfirmationMessage(lead, matchedDoctor);
    lead.lane = "paid";
    lead.updatedAt = nowIso();
    return b;
  });
  revalidatePath("/board");
  revalidatePath("/board/patients");
  return board;
}

export async function advanceLane(
  leadId: string,
  toLane: LaneId,
  payload?: AdvancePayload,
): Promise<{ board?: Board; error?: string }> {
  let error: string | undefined;
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);

    if (payload?.symptomsSummary !== undefined) lead.symptomsSummary = payload.symptomsSummary;
    if (payload?.reportLinks !== undefined) lead.reportLinks = payload.reportLinks;
    if (payload?.appointment) lead.appointment = { ...(lead.appointment ?? {}), ...payload.appointment };
    if (payload?.appointmentConfirmed !== undefined && lead.appointment) {
      lead.appointment.patientConfirmed = payload.appointmentConfirmed;
    }
    if (payload?.payment) lead.payment = { ...(lead.payment ?? {}), ...payload.payment };
    if (payload?.zoom) lead.zoom = { ...(lead.zoom ?? {}), ...payload.zoom };

    const gate = checkGate(lead, toLane);
    if (!gate.ok) {
      error = gate.reason;
      return b;
    }

    lead.lane = toLane;
    lead.updatedAt = nowIso();
    return b;
  });
  if (error) return { error };
  revalidatePath("/board");
  return { board };
}

export async function markLost(leadId: string, reason: string): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);
    lead.lane = "lost";
    lead.lostReason = reason.trim() || "(no reason given)";
    lead.updatedAt = nowIso();
    return b;
  });
  revalidatePath("/board");
  return board;
}

export async function markCompleted(leadId: string): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);
    lead.lane = "completed";
    lead.updatedAt = nowIso();
    return b;
  });
  revalidatePath("/board");
  return board;
}

export async function resetBoard(): Promise<Board> {
  const fresh = await resetBoardFile();
  revalidatePath("/board");
  return fresh;
}

export async function attachZoomLink(leadId: string, link: string): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);
    lead.zoom = { ...(lead.zoom ?? {}), link: link.trim(), sentAt: nowIso() };
    // Regenerate the confirmation message so it now includes the Zoom link.
    const doctor = lead.selectedDoctorId
      ? b.doctors.find((d) => d.id === lead.selectedDoctorId)
      : undefined;
    lead.confirmationMessage = buildConfirmationMessage(lead, doctor);
    lead.updatedAt = nowIso();
    return b;
  });
  revalidatePath("/board");
  return board;
}

// ----- Doctor master CRUD -----

export type DoctorInput = Omit<Doctor, "id" | "createdAt" | "updatedAt">;

export async function createDoctor(input: DoctorInput): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    b.doctors.push({
      ...input,
      id: newId("doc"),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });
    return b;
  });
  revalidatePath("/board/doctors");
  revalidatePath("/board");
  return board;
}

export async function updateDoctor(doctorId: string, patch: Partial<DoctorInput>): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    const doc = b.doctors.find((d) => d.id === doctorId);
    if (!doc) throw new Error(`Doctor not found: ${doctorId}`);
    Object.assign(doc, patch, { updatedAt: nowIso() });
    return b;
  });
  revalidatePath("/board/doctors");
  revalidatePath("/board");
  return board;
}

export async function deleteDoctor(doctorId: string): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    b.doctors = b.doctors.filter((d) => d.id !== doctorId);
    return b;
  });
  revalidatePath("/board/doctors");
  return board;
}
