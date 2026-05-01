"use server";

import { revalidatePath } from "next/cache";
import { draftReply } from "@/lib/board/gemini";
import { checkGate } from "@/lib/board/lanes";
import { findLead, mutateBoard, newId, resetBoardFile, getBoard } from "@/lib/board/store";
import type { AdvancePayload, Board, Doctor, LaneId, LeadSource, Message } from "@/lib/board/types";

function nowIso(): string {
  return new Date().toISOString();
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
}): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    const patientInitiated = input.source === "direct_whatsapp";
    const lane: LaneId = patientInitiated ? "qualification" : "new_inquiry";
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
      id: newId("lead"),
      patientName: input.patientName.trim(),
      phone: input.phone.replace(/[^\d]/g, ""),
      email: input.email?.trim() || undefined,
      city: input.city?.trim() || undefined,
      specialty: input.specialty?.trim() || undefined,
      concern: input.concern.trim(),
      source: input.source,
      patientInitiated,
      lane,
      messages,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });
    return b;
  });
  revalidatePath("/board");
  revalidatePath("/board/patients");
  return board;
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

export async function attachPaymentLink(
  leadId: string,
  link: string,
  amount: string,
): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);
    lead.payment = { ...(lead.payment ?? {}), razorpayLink: link.trim(), amount: amount.trim() };
    lead.updatedAt = nowIso();
    return b;
  });
  revalidatePath("/board");
  return board;
}

export async function markPaymentReceived(leadId: string): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);
    if (!lead.payment?.razorpayLink) throw new Error("Attach a Razorpay link first.");
    lead.payment = { ...lead.payment, receivedAt: nowIso() };
    lead.updatedAt = nowIso();
    return b;
  });
  revalidatePath("/board");
  return board;
}

export async function attachZoomLink(leadId: string, link: string): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);
    lead.zoom = { ...(lead.zoom ?? {}), link: link.trim(), sentAt: nowIso() };
    lead.updatedAt = nowIso();
    return b;
  });
  revalidatePath("/board");
  return board;
}

export async function attachPrescription(
  leadId: string,
  link: string,
  notes: string,
): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);
    lead.prescription = {
      ...(lead.prescription ?? {}),
      link: link.trim() || undefined,
      notes: notes.trim() || undefined,
      sentAt: nowIso(),
    };
    lead.updatedAt = nowIso();
    return b;
  });
  revalidatePath("/board");
  revalidatePath("/board/patients");
  return board;
}

export async function setAppointmentConfirmed(leadId: string, confirmed: boolean): Promise<Board> {
  const board = await mutateBoard(async (b) => {
    const lead = findLead(b, leadId);
    if (!lead.appointment) throw new Error("No appointment to confirm.");
    lead.appointment.patientConfirmed = confirmed;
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
