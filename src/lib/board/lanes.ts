import type { LaneId, LeadCard } from "./types";

export type LaneMeta = {
  id: LaneId;
  title: string;
  subtitle: string;
  accent: string;
  terminal?: boolean;
};

export const LANES: LaneMeta[] = [
  {
    id: "new_inquiry",
    title: "New inquiry",
    subtitle: "Send the first message",
    accent: "#1d6b62",
  },
  {
    id: "qualification",
    title: "Qualification in progress",
    subtitle: "Conversation underway",
    accent: "#2a8a7c",
  },
  {
    id: "qualified",
    title: "Lead qualified",
    subtitle: "Capture symptoms & reports",
    accent: "#3a9d8f",
  },
  {
    id: "details_collected",
    title: "Assign doctor",
    subtitle: "Pick doctor & propose slot",
    accent: "#4a7ba0",
  },
  {
    id: "appointment_proposed",
    title: "Appointment proposed",
    subtitle: "Awaiting patient confirmation",
    accent: "#5b67b5",
  },
  {
    id: "payment_pending",
    title: "Payment pending",
    subtitle: "Razorpay link sent",
    accent: "#a9353f",
  },
  {
    id: "payment_received",
    title: "Schedule call",
    subtitle: "Send Zoom link",
    accent: "#8a4f1f",
  },
  {
    id: "zoom_scheduled",
    title: "Zoom scheduled",
    subtitle: "Awaiting consult",
    accent: "#3d7d44",
  },
  {
    id: "prescription_pending",
    title: "Prescription",
    subtitle: "Share doctor's notes",
    accent: "#7a4d96",
  },
  {
    id: "completed",
    title: "Completed",
    subtitle: "Consult done",
    accent: "#4d5a4d",
    terminal: true,
  },
  {
    id: "lost",
    title: "Lost / Cancelled",
    subtitle: "Closed without consult",
    accent: "#7a7a7a",
    terminal: true,
  },
];

export const LANE_ORDER: LaneId[] = LANES.map((l) => l.id);

export function getLaneMeta(id: LaneId): LaneMeta {
  const meta = LANES.find((l) => l.id === id);
  if (!meta) throw new Error(`Unknown lane: ${id}`);
  return meta;
}

export function nextLane(id: LaneId): LaneId | null {
  const flow: LaneId[] = [
    "new_inquiry",
    "qualification",
    "qualified",
    "details_collected",
    "appointment_proposed",
    "payment_pending",
    "payment_received",
    "zoom_scheduled",
    "prescription_pending",
    "completed",
  ];
  const idx = flow.indexOf(id);
  if (idx === -1 || idx === flow.length - 1) return null;
  return flow[idx + 1];
}

export type GateResult = { ok: true } | { ok: false; reason: string };

export function checkGate(lead: LeadCard, toLane: LaneId): GateResult {
  switch (toLane) {
    case "qualification":
      if (lead.lane === "new_inquiry" && !lead.messages.some((m) => m.direction === "outbound")) {
        return { ok: false, reason: "Send the first message before advancing." };
      }
      return { ok: true };
    case "qualified":
      if (lead.messages.length < 2) {
        return { ok: false, reason: "Have at least one back-and-forth before qualifying." };
      }
      return { ok: true };
    case "details_collected":
      if (!lead.symptomsSummary || lead.symptomsSummary.trim().length < 5) {
        return { ok: false, reason: "Capture a symptom summary first." };
      }
      return { ok: true };
    case "appointment_proposed":
      if (!lead.appointment?.doctorName || !lead.appointment?.scheduledFor) {
        return { ok: false, reason: "Pick a doctor and slot before proposing." };
      }
      return { ok: true };
    case "payment_pending":
      if (!lead.appointment?.patientConfirmed) {
        return { ok: false, reason: "Patient must confirm the appointment first." };
      }
      return { ok: true };
    case "payment_received":
      if (!lead.payment?.razorpayLink) {
        return { ok: false, reason: "Attach a Razorpay link before requesting payment." };
      }
      if (!lead.payment?.receivedAt) {
        return { ok: false, reason: "Mark payment received first." };
      }
      return { ok: true };
    case "zoom_scheduled":
      if (!lead.zoom?.link) {
        return { ok: false, reason: "Add a Zoom link before scheduling." };
      }
      return { ok: true };
    case "prescription_pending":
      return { ok: true };
    case "completed":
      if (lead.lane === "prescription_pending" && !lead.prescription?.sentAt) {
        return { ok: false, reason: "Share the doctor's prescription before completing." };
      }
      return { ok: true };
    case "lost":
      return { ok: true };
    case "new_inquiry":
      return { ok: true };
  }
}
