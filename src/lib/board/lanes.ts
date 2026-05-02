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
    subtitle: "Send the shortlist",
    accent: "#1d6b62",
  },
  {
    id: "link_sent",
    title: "Link sent",
    subtitle: "Awaiting patient pick",
    accent: "#2a8a7c",
  },
  {
    id: "booking_held",
    title: "Slot held",
    subtitle: "Awaiting payment",
    accent: "#a06324",
  },
  {
    id: "paid",
    title: "Paid",
    subtitle: "Schedule the call",
    accent: "#3a7a5e",
  },
  {
    id: "zoom_scheduled",
    title: "Zoom scheduled",
    subtitle: "Awaiting consult",
    accent: "#3d7d44",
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

const FLOW: LaneId[] = [
  "new_inquiry",
  "link_sent",
  "booking_held",
  "paid",
  "zoom_scheduled",
  "completed",
];

export function getLaneMeta(id: LaneId): LaneMeta {
  const meta = LANES.find((l) => l.id === id);
  if (!meta) throw new Error(`Unknown lane: ${id}`);
  return meta;
}

export function nextLane(id: LaneId): LaneId | null {
  const idx = FLOW.indexOf(id);
  if (idx === -1 || idx === FLOW.length - 1) return null;
  return FLOW[idx + 1];
}

export type GateResult = { ok: true } | { ok: false; reason: string };

export function checkGate(lead: LeadCard, toLane: LaneId): GateResult {
  switch (toLane) {
    case "link_sent":
      if (!lead.shortlistDoctorIds?.length) {
        return { ok: false, reason: "Generate the doctor shortlist first." };
      }
      return { ok: true };
    case "booking_held":
      if (!lead.selectedDoctorId || !lead.selectedSlotStartsAt) {
        return { ok: false, reason: "Patient must pick a doctor + slot first." };
      }
      return { ok: true };
    case "paid":
      if (!lead.payment?.receivedAt) {
        return { ok: false, reason: "Mark payment received first." };
      }
      return { ok: true };
    case "zoom_scheduled":
      if (!lead.zoom?.link) {
        return { ok: false, reason: "Add a Zoom link before scheduling." };
      }
      return { ok: true };
    case "completed":
    case "lost":
    case "new_inquiry":
      return { ok: true };
  }
}

// Maps any legacy lane id (from before the simplification) to the closest
// equivalent in the new 7-lane model. Used by getBoard() for migration.
export function migrateLegacyLane(legacy: string): LaneId {
  switch (legacy) {
    case "new_inquiry":
      return "new_inquiry";
    case "qualification":
    case "qualified":
    case "details_collected":
    case "appointment_proposed":
      return "link_sent";
    case "payment_pending":
      return "booking_held";
    case "payment_received":
    case "prescription_pending":
      return "zoom_scheduled";
    case "link_sent":
    case "booking_held":
    case "paid":
    case "zoom_scheduled":
    case "completed":
    case "lost":
      return legacy;
    default:
      return "new_inquiry";
  }
}
