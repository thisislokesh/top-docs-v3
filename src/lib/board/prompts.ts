import type { Doctor, LaneId, LeadCard } from "./types";

const SYSTEM = `You are an operations concierge for Top Docs, a premium second-opinion teleconsultation service for patients in India.

Tone: warm, professional, conversational. Use clear English with light Hinglish only where it sounds natural. Never overpromise medically.

Output rules:
- Reply with ONLY the WhatsApp message text. No quotes, no markdown, no preamble like "Here is the message:".
- Keep it short and scannable. End with one clear ask or next step.
- Use the patient's first name if known. Sign off as "— Top Docs Concierge" only on the very first outbound message.`;

function laneInstruction(lane: LaneId, lead: LeadCard): string {
  switch (lane) {
    case "new_inquiry":
      return `This is the FIRST outbound WhatsApp message. Greet the patient by first name, briefly introduce Top Docs (premium second-opinion consultations with senior specialists), reference their concern, and ask if they can share a couple more details about what's been happening so we can match the right specialist.`;
    case "link_sent":
      return `Booking link has been shared. Send a polite nudge if needed.`;
    case "booking_held":
      return `Patient picked a slot. Politely confirm and remind them about payment.`;
    case "paid": {
      const a = lead.appointment;
      const when = a?.scheduledFor
        ? new Date(a.scheduledFor).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
        : "the scheduled time";
      return `Payment received. Confirm the appointment with the doctor (${a?.doctorName ?? "TBD"}) at ${when}. Mention that the Zoom link will follow shortly.`;
    }
    case "zoom_scheduled": {
      const link = lead.zoom?.link ?? "(Zoom link will be shared)";
      const a = lead.appointment;
      const when = a?.scheduledFor
        ? new Date(a.scheduledFor).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
        : "the scheduled time";
      return `Confirm consultation. Share the Zoom link (${link}) and the time (${when}). Tell them to join 5 minutes early and keep their reports handy.`;
    }
    case "completed":
      return `Send a brief post-consult thank-you and ask if they have any clarifications, with offer of follow-up.`;
    case "lost":
      return `Polite, no-pressure check-in offering to help whenever they're ready.`;
  }
}

export function buildPrompt(lead: LeadCard): { system: string; user: string } {
  const lastMessages = lead.messages.slice(-6);
  const transcript = lastMessages.length
    ? lastMessages
        .map((m) => `${m.direction === "outbound" ? "Concierge" : "Patient"}: ${m.body}`)
        .join("\n")
    : "(no prior messages)";

  const profileLines = [
    `Patient name: ${lead.patientName}`,
    `City: ${lead.city ?? "(unknown)"}`,
    `Specialty interest: ${lead.specialty ?? "(unknown)"}`,
    `Stated concern: ${lead.concern}`,
    lead.symptomsSummary ? `Captured symptoms summary: ${lead.symptomsSummary}` : null,
    `Lane: ${lead.lane}`,
  ].filter(Boolean).join("\n");

  const user = [
    "Patient profile:",
    profileLines,
    "",
    "Recent conversation (oldest first):",
    transcript,
    "",
    "Task:",
    laneInstruction(lead.lane, lead),
  ].join("\n");

  return { system: SYSTEM, user };
}

// ---------------- Deterministic message templates ----------------
// These build a sendable WhatsApp message without any external API call.
// They're used directly in v1 (manual copy-paste) so ops doesn't need a
// Gemini round-trip for every shortlist / confirmation.

export function buildShortlistMessage(
  lead: LeadCard,
  doctors: Doctor[],
  bookingUrl: string,
): string {
  const firstName = lead.patientName.split(" ")[0] ?? lead.patientName;
  const specialty = lead.specialty ?? "specialist";
  const intro = `Hi ${firstName}, this is Top Docs concierge. Thanks for reaching out about your ${specialty.toLowerCase()} concern — we've shortlisted ${doctors.length} senior specialist${doctors.length === 1 ? "" : "s"} for you:`;

  const lines = doctors.map((d, i) => {
    const exp = d.yearsExperience !== undefined ? `${d.yearsExperience} yrs` : "";
    const fee = d.consultationFee ? ` · ${d.consultationFee}` : "";
    const hospital = d.hospital ? ` (${d.hospital})` : "";
    const meta = [exp, d.expertise].filter(Boolean).join(" · ");
    return `${i + 1}. ${d.name}${hospital}${fee}${meta ? `\n   ${meta}` : ""}`;
  });

  const cta = `Pick a doctor and slot here:\n${bookingUrl}`;
  const sign = "— Top Docs Concierge";

  return [intro, "", lines.join("\n\n"), "", cta, "", sign].join("\n").trim();
}

export function buildConfirmationMessage(
  lead: LeadCard,
  doctor: Doctor | undefined,
): string {
  const firstName = lead.patientName.split(" ")[0] ?? lead.patientName;
  const a = lead.appointment;
  const when = a?.scheduledFor
    ? new Date(a.scheduledFor).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "the scheduled time";
  const doc = doctor?.name ?? a?.doctorName ?? "the doctor";
  const hospital = doctor?.hospital ? ` (${doctor.hospital})` : "";
  const zoom = lead.zoom?.link
    ? `Zoom link: ${lead.zoom.link}`
    : "Your Zoom link will be shared shortly.";
  return [
    `Hi ${firstName}, your consultation is confirmed.`,
    `Doctor: ${doc}${hospital}`,
    `Time: ${when}`,
    "",
    zoom,
    "",
    "Please join 5 minutes early and keep your reports handy.",
  ].join("\n");
}
