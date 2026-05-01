import type { LaneId, LeadCard } from "./types";

const SYSTEM = `You are an operations concierge for Top Docs, a premium second-opinion teleconsultation service for patients in India.

Tone: warm, professional, conversational. Use clear English with light Hinglish only where it sounds natural. Never overpromise medically.

Output rules:
- Reply with ONLY the WhatsApp message text. No quotes, no markdown, no preamble like "Here is the message:".
- Keep it 2 to 4 short lines. End with one clear ask or next step.
- Use the patient's first name if known. Sign off as "— Top Docs Concierge" only on the very first outbound message.`;

function laneInstruction(lane: LaneId, lead: LeadCard): string {
  switch (lane) {
    case "new_inquiry":
      return `This is the FIRST outbound WhatsApp message. Greet the patient by first name, briefly introduce Top Docs (premium second-opinion consultations with senior specialists), reference their concern, and ask if they can share a couple more details about what's been happening so we can match the right specialist.`;
    case "qualification":
      return `Conversation is in progress. Continue gathering qualifying info — what's their primary worry, how soon do they need the consult, do they have prior reports? If they've asked about price, mention that consultations start at ₹2,000 and depend on the specialist.`;
    case "qualified":
      return `Patient is engaged. Politely ask them to share their key reports / prescriptions / discharge summary so we can shortlist the right specialist. Mention WhatsApp upload is fine.`;
    case "details_collected":
      return `We're shortlisting a doctor. Reassure the patient that we're on it and will revert within a few hours with a proposed specialist and slot.`;
    case "appointment_proposed": {
      const a = lead.appointment;
      const when = a?.scheduledFor ? new Date(a.scheduledFor).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "TBD";
      return `Propose the doctor and slot. Doctor: ${a?.doctorName ?? "TBD"} (${a?.specialty ?? "TBD"}). Slot: ${when}. Fee: ${a?.fee ?? "TBD"}. Ask for confirmation.`;
    }
    case "payment_pending": {
      const link =
        lead.payment?.razorpayLink ??
        process.env.NEXT_PUBLIC_RAZORPAY_LINK ??
        "(payment link will be shared)";
      const amt = lead.payment?.amount ?? lead.appointment?.fee ?? "consultation fee";
      return `Patient confirmed. Politely request payment of ${amt} via the secure Razorpay link to lock the slot: ${link}. Mention the slot is held for 2 hours.`;
    }
    case "payment_received": {
      const link = lead.zoom?.link ?? "(Zoom link will be shared)";
      const a = lead.appointment;
      const when = a?.scheduledFor ? new Date(a.scheduledFor).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "the scheduled time";
      return `Payment received — confirm the consultation. Share the Zoom link (${link}) and the time (${when}). Tell them to join 5 minutes early and keep their reports handy.`;
    }
    case "zoom_scheduled":
      return `Send a friendly day-of reminder with the Zoom link and time. Reassure them.`;
    case "prescription_pending": {
      const link = lead.prescription?.link ? `Prescription link: ${lead.prescription.link}.` : "";
      const summary = lead.prescription?.notes ? `Brief summary: ${lead.prescription.notes}.` : "";
      return `Consultation done. Share the doctor's prescription with the patient on WhatsApp. ${link} ${summary} Encourage them to reach out for any clarifications.`.trim();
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
