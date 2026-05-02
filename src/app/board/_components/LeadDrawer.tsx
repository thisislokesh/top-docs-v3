"use client";

import { getLaneMeta } from "@/lib/board/lanes";
import type { AdvancePayload, Doctor, LaneId, LeadCard } from "@/lib/board/types";
import { ConversationPanel } from "./ConversationPanel";
import { StageGateForm } from "./StageGateForm";

type Props = {
  lead: LeadCard;
  doctors: Doctor[];
  pending: boolean;
  hasGeminiKey: boolean;
  onClose: () => void;
  onSendOutbound: (body: string, aiGenerated: boolean) => Promise<void>;
  onAddInbound: (body: string) => Promise<void>;
  onDraftAi: () => Promise<{ text: string; ok: boolean; note?: string }>;
  onAdvance: (toLane: LaneId, payload?: AdvancePayload) => Promise<void>;
  onGenerateShortlist: () => Promise<void>;
  onMarkShortlistSent: () => Promise<void>;
  onConfirmPayment: () => Promise<void>;
  onAttachZoom: (link: string) => Promise<void>;
  onMarkLost: (reason: string) => Promise<void>;
  onMarkCompleted: () => Promise<void>;
};

export function LeadDrawer(props: Props) {
  const { lead, onClose } = props;
  const meta = getLaneMeta(lead.lane);

  // Derive booking URL from the current host once at render. Safe in a "use client"
  // tree because effects/event handlers see window after hydration; for the initial
  // SSR-paint we fall back to a relative path.
  const bookingUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/book/${lead.id}`
      : `/book/${lead.id}`;

  const selectedDoctor = lead.selectedDoctorId
    ? props.doctors.find((d) => d.id === lead.selectedDoctorId)
    : undefined;

  return (
    <>
      <div
        className="fixed inset-0 bg-[#172321]/30 backdrop-blur-[1px] z-30"
        onClick={onClose}
      />
      <aside
        className="fixed right-0 top-0 h-screen w-full sm:w-[540px] bg-white border-l border-[#dde0d9] shadow-xl z-40 flex flex-col"
        role="dialog"
        aria-label={`Lead details: ${lead.patientName}`}
      >
        <header className="border-b border-[#e6e7e3] px-5 py-3.5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full" style={{ background: meta.accent }} />
              <span className="text-[11px] font-medium uppercase tracking-wide text-[#5b6360]">{meta.title}</span>
              {lead.patientInitiated ? (
                <span className="inline-flex items-center rounded-full bg-[#fff1d6] text-[#8a4f1f] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide">
                  patient-initiated
                </span>
              ) : null}
            </div>
            <h2 className="mt-1 text-[18px] font-semibold text-[#172321] truncate">{lead.patientName}</h2>
            <p className="text-[12.5px] text-[#5b6360] truncate">
              {lead.specialty ?? "—"}
              {lead.city ? ` · ${lead.city}` : ""} · {lead.phone}
              {lead.email ? ` · ${lead.email}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[13px] text-[#5b6360] hover:text-[#172321] px-2 py-1 rounded-md hover:bg-[#f0f1ec]"
            aria-label="Close"
          >
            ✕
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <section>
            <h3 className="text-[13px] font-semibold uppercase tracking-wide text-[#5b6360]">Patient summary</h3>
            <div className="mt-2 rounded-lg border border-[#e6e7e3] bg-[#f7f8f6] p-3 text-[13px] leading-snug space-y-1">
              <p><span className="text-[#7a807d]">Concern:</span> {lead.concern}</p>
              {lead.shortlistSentAt ? (
                <p>
                  <span className="text-[#7a807d]">Shortlist sent:</span>{" "}
                  {new Date(lead.shortlistSentAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </p>
              ) : null}
              {lead.appointment ? (
                <p>
                  <span className="text-[#7a807d]">Appointment:</span>{" "}
                  {lead.appointment.doctorName}
                  {selectedDoctor?.hospital ? ` (${selectedDoctor.hospital})` : ""} ·{" "}
                  {new Date(lead.appointment.scheduledFor).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                  {" · "}
                  {lead.appointment.fee}
                </p>
              ) : null}
              {lead.payment?.receivedAt ? (
                <p><span className="text-[#7a807d]">Payment:</span> received ({lead.payment.amount ?? "—"})</p>
              ) : lead.payment?.razorpayLink ? (
                <p><span className="text-[#7a807d]">Payment:</span> link with patient · awaiting</p>
              ) : null}
              {lead.zoom?.link ? (
                <p className="break-all"><span className="text-[#7a807d]">Zoom:</span> {lead.zoom.link}</p>
              ) : null}
              {lead.lostReason ? (
                <p><span className="text-[#7a807d]">Lost:</span> {lead.lostReason}</p>
              ) : null}
            </div>
          </section>

          <ConversationPanel
            lead={lead}
            pending={props.pending}
            onSendOutbound={props.onSendOutbound}
            onAddInbound={props.onAddInbound}
            onDraftAi={props.onDraftAi}
            hasGeminiKey={props.hasGeminiKey}
          />

          <StageGateForm
            lead={lead}
            doctors={props.doctors}
            bookingUrl={bookingUrl}
            pending={props.pending}
            onAdvance={props.onAdvance}
            onGenerateShortlist={props.onGenerateShortlist}
            onMarkShortlistSent={props.onMarkShortlistSent}
            onConfirmPayment={props.onConfirmPayment}
            onAttachZoom={props.onAttachZoom}
            onMarkLost={props.onMarkLost}
            onMarkCompleted={props.onMarkCompleted}
          />
        </div>
      </aside>
    </>
  );
}
