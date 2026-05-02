"use client";

import { useState } from "react";
import type { AdvancePayload, Doctor, LaneId, LeadCard } from "@/lib/board/types";

type Props = {
  lead: LeadCard;
  doctors: Doctor[];
  bookingUrl: string;
  pending: boolean;
  onAdvance: (toLane: LaneId, payload?: AdvancePayload) => Promise<void>;
  onGenerateShortlist: () => Promise<void>;
  onMarkShortlistSent: () => Promise<void>;
  onConfirmPayment: () => Promise<void>;
  onAttachZoom: (link: string) => Promise<void>;
  onMarkLost: (reason: string) => Promise<void>;
  onMarkCompleted: () => Promise<void>;
};

export function StageGateForm(props: Props) {
  const { lead } = props;
  return (
    <section className="space-y-3">
      <header className="flex items-center justify-between">
        <h3 className="text-[13px] font-semibold uppercase tracking-wide text-[#5b6360]">
          Stage gate
        </h3>
        <span className="text-[11px] text-[#9aa19d]">{lead.lane}</span>
      </header>
      <div className="rounded-lg border border-[#e6e7e3] bg-white p-3 space-y-3">
        {renderForLane(props)}
      </div>
      <LostFooter pending={props.pending} onMarkLost={props.onMarkLost} laneId={lead.lane} />
    </section>
  );
}

function renderForLane(p: Props) {
  switch (p.lead.lane) {
    case "new_inquiry":
      return <NewInquiryForm {...p} />;
    case "link_sent":
      return <LinkSentForm {...p} />;
    case "booking_held":
      return <BookingHeldForm {...p} />;
    case "paid":
      return <PaidForm {...p} />;
    case "zoom_scheduled":
      return <ZoomScheduledForm {...p} />;
    case "completed":
      return <p className="text-[13px] text-[#5b6360]">This lead is completed.</p>;
    case "lost":
      return (
        <p className="text-[13px] text-[#5b6360]">
          Lead marked lost{p.lead.lostReason ? ` — ${p.lead.lostReason}` : ""}.
        </p>
      );
  }
}

// -- new_inquiry: generate (or regenerate) the shortlist, then "Send to patient"
function NewInquiryForm({ lead, doctors, bookingUrl, pending, onGenerateShortlist, onMarkShortlistSent }: Props) {
  const [copied, setCopied] = useState(false);

  const shortlist = (lead.shortlistDoctorIds ?? [])
    .map((id) => doctors.find((d) => d.id === id))
    .filter(Boolean) as Doctor[];

  async function copyAndOpen() {
    const text = lead.shortlistMessage ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
    const url = `https://wa.me/${lead.phone}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-3">
      {!lead.shortlistMessage ? (
        <div className="space-y-2">
          <p className="text-[12.5px] text-[#3b423f] leading-snug">
            Generate the doctor shortlist message for this patient based on their specialty.
          </p>
          <button
            type="button"
            onClick={onGenerateShortlist}
            disabled={pending}
            className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#173f45] text-white hover:bg-[#1d6b62] disabled:opacity-50"
          >
            Generate shortlist
          </button>
        </div>
      ) : (
        <>
          <div className="rounded-md border border-[#e6e7e3] bg-[#fbf9f4] p-3 space-y-1.5">
            <div className="text-[11px] font-medium uppercase tracking-wide text-[#5b6e6a]">
              Shortlisted ({shortlist.length})
            </div>
            <ul className="text-[12.5px] text-[#3b423f] space-y-0.5">
              {shortlist.map((d) => (
                <li key={d.id}>
                  {d.name} — {d.hospital ?? "—"} · {d.consultationFee ?? "—"}
                </li>
              ))}
            </ul>
            <div className="text-[11.5px] text-[#5b6e6a] mt-1.5">
              Booking link:{" "}
              <code className="font-mono-tight text-[11px] text-[#0e4540] break-all">{bookingUrl}</code>
            </div>
          </div>
          <textarea
            readOnly
            rows={6}
            value={lead.shortlistMessage}
            className="board-input font-mono-tight text-[12px] leading-snug"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onGenerateShortlist}
              disabled={pending}
              className="text-[12px] font-medium px-2.5 py-1.5 rounded-md border border-[#dde0d9] bg-white hover:bg-[#f0f1ec] disabled:opacity-50"
            >
              Regenerate
            </button>
            <button
              type="button"
              onClick={copyAndOpen}
              disabled={pending}
              className="text-[12.5px] font-medium px-3 py-1.5 rounded-md bg-[#1d6b62] text-white hover:bg-[#173f45] disabled:opacity-50"
            >
              {copied ? "Copied — opening WhatsApp" : "Copy + open WhatsApp"}
            </button>
            <button
              type="button"
              onClick={onMarkShortlistSent}
              disabled={pending}
              className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#173f45] text-white hover:bg-[#1d6b62] disabled:opacity-50"
            >
              Mark sent →
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// -- link_sent: waiting for patient to pick. Show resend, regenerate, or skip-ahead.
function LinkSentForm({ lead, bookingUrl, pending, onMarkShortlistSent, onGenerateShortlist }: Props) {
  return (
    <div className="space-y-2">
      <p className="text-[12.5px] text-[#3b423f] leading-snug">
        Booking link is with the patient. They will appear in <span className="font-medium">Slot held</span> automatically once they pick a doctor and slot.
      </p>
      <div className="rounded-md bg-[#f7f8f6] border border-[#efe9da] px-3 py-2 text-[11.5px] text-[#5b6e6a]">
        Patient&rsquo;s booking link:
        <div className="mt-1 break-all font-mono-tight text-[11.5px] text-[#0e4540]">
          {bookingUrl}
        </div>
      </div>
      {lead.shortlistMessage ? (
        <details className="rounded-md border border-[#efe9da] bg-white px-3 py-2">
          <summary className="text-[11.5px] font-medium text-[#5b6e6a] cursor-pointer select-none">
            Resend the shortlist message
          </summary>
          <pre className="mt-2 whitespace-pre-wrap font-mono-tight text-[11.5px] text-[#3b423f] leading-snug">
{lead.shortlistMessage}
          </pre>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onGenerateShortlist}
              disabled={pending}
              className="text-[11.5px] font-medium px-2 py-1 rounded-md border border-[#dde0d9] bg-white hover:bg-[#f0f1ec] disabled:opacity-50"
            >
              Regenerate
            </button>
            <button
              type="button"
              onClick={onMarkShortlistSent}
              disabled={pending}
              className="text-[11.5px] font-medium px-2 py-1 rounded-md border border-[#dde0d9] bg-white hover:bg-[#f0f1ec] disabled:opacity-50"
            >
              Reset &ldquo;sent&rdquo; timestamp
            </button>
          </div>
        </details>
      ) : null}
    </div>
  );
}

// -- booking_held: patient picked a slot. Operator marks payment received.
function BookingHeldForm({ lead, doctors, pending, onConfirmPayment }: Props) {
  const doc = doctors.find((d) => d.id === lead.selectedDoctorId);
  const when = lead.selectedSlotStartsAt
    ? new Date(lead.selectedSlotStartsAt).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";
  return (
    <div className="space-y-2">
      <div className="rounded-md bg-[#fbf9f4] border border-[#efe9da] p-3 text-[12.5px] space-y-0.5">
        <div><span className="text-[#5b6e6a]">Doctor:</span> {doc?.name ?? lead.appointment?.doctorName ?? "—"}</div>
        <div><span className="text-[#5b6e6a]">Hospital:</span> {doc?.hospital ?? "—"}</div>
        <div><span className="text-[#5b6e6a]">Slot:</span> {when}</div>
        <div><span className="text-[#5b6e6a]">Fee:</span> {lead.appointment?.fee ?? "—"}</div>
        <div><span className="text-[#5b6e6a]">Razorpay:</span> {lead.payment?.razorpayLink ?? "—"}</div>
      </div>
      <p className="text-[11.5px] text-[#7a807d]">
        Verify the payment on Razorpay&rsquo;s dashboard, then click below to advance.
      </p>
      <button
        type="button"
        onClick={onConfirmPayment}
        disabled={pending}
        className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#173f45] text-white hover:bg-[#1d6b62] disabled:opacity-50"
      >
        Mark payment received →
      </button>
    </div>
  );
}

// -- paid: ops adds Zoom link.
function PaidForm({ lead, pending, onAttachZoom, onAdvance }: Props) {
  const [link, setLink] = useState(lead.zoom?.link ?? "");
  const hasLink = Boolean(lead.zoom?.link);
  return (
    <div className="space-y-2">
      <Field label="Zoom meeting link">
        <input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://zoom.us/j/…"
          className="board-input"
        />
      </Field>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onAttachZoom(link)}
          disabled={pending || !link.trim()}
          className="text-[12.5px] font-medium px-2.5 py-1 rounded-md border border-[#1d6b62] text-[#1d6b62] hover:bg-[#e6f0ee] disabled:opacity-50"
        >
          {hasLink ? "Update Zoom link" : "Save Zoom link"}
        </button>
        <button
          type="button"
          onClick={() => onAdvance("zoom_scheduled")}
          disabled={pending || !hasLink}
          className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#173f45] text-white hover:bg-[#1d6b62] disabled:opacity-50"
        >
          Move to: Zoom scheduled →
        </button>
      </div>
      {lead.confirmationMessage ? (
        <details className="rounded-md border border-[#efe9da] bg-white px-3 py-2">
          <summary className="text-[11.5px] font-medium text-[#5b6e6a] cursor-pointer select-none">
            Confirmation message preview
          </summary>
          <pre className="mt-2 whitespace-pre-wrap font-mono-tight text-[11.5px] text-[#3b423f] leading-snug">
{lead.confirmationMessage}
          </pre>
        </details>
      ) : null}
    </div>
  );
}

// -- zoom_scheduled: send the confirmation, then mark completed when consult is done.
function ZoomScheduledForm({ lead, pending, onMarkCompleted }: Props) {
  return (
    <div className="space-y-2">
      <p className="text-[12.5px] text-[#3b423f]">
        Zoom link saved. Send the confirmation WhatsApp below. Click &ldquo;Mark Completed&rdquo; once the consult finishes.
      </p>
      {lead.confirmationMessage ? (
        <pre className="rounded-md bg-[#f7f8f6] border border-[#efe9da] px-3 py-2 whitespace-pre-wrap font-mono-tight text-[11.5px] text-[#3b423f] leading-snug">
{lead.confirmationMessage}
        </pre>
      ) : null}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onMarkCompleted}
          disabled={pending}
          className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#173f45] text-white hover:bg-[#1d6b62] disabled:opacity-50"
        >
          Mark Completed
        </button>
      </div>
    </div>
  );
}

function LostFooter({
  pending,
  onMarkLost,
  laneId,
}: {
  pending: boolean;
  onMarkLost: Props["onMarkLost"];
  laneId: LaneId;
}) {
  const [reason, setReason] = useState("");
  const [show, setShow] = useState(false);
  if (laneId === "lost" || laneId === "completed") return null;
  return (
    <div className="text-[11.5px]">
      {show ? (
        <div className="flex items-center gap-2">
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason (e.g. price too high)"
            className="flex-1 rounded-md border border-[#dde0d9] bg-white px-2.5 py-1 text-[12px]"
          />
          <button
            type="button"
            onClick={() => onMarkLost(reason)}
            disabled={pending}
            className="font-medium px-2 py-1 rounded-md bg-[#a9353f] text-white hover:bg-[#8a2b34] disabled:opacity-50"
          >
            Confirm Lost
          </button>
          <button type="button" onClick={() => setShow(false)} className="text-[#7a807d] hover:underline">cancel</button>
        </div>
      ) : (
        <button type="button" onClick={() => setShow(true)} className="text-[#a9353f] hover:underline">
          Mark this lead as Lost
        </button>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[11px] font-medium uppercase tracking-wide text-[#7a807d] mb-0.5">
        {label}
      </span>
      {children}
    </label>
  );
}
