"use client";

import { useState } from "react";
import type { AdvancePayload, Doctor, LaneId, LeadCard } from "@/lib/board/types";

type Props = {
  lead: LeadCard;
  doctors: Doctor[];
  pending: boolean;
  onAdvance: (toLane: LaneId, payload?: AdvancePayload) => Promise<void>;
  onAttachPayment: (link: string, amount: string) => Promise<void>;
  onMarkPaid: () => Promise<void>;
  onAttachZoom: (link: string) => Promise<void>;
  onAttachPrescription: (link: string, notes: string) => Promise<void>;
  onConfirmAppointment: (confirmed: boolean) => Promise<void>;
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
  const { lead } = p;
  switch (lead.lane) {
    case "new_inquiry":
      return <SimpleAdvance label="Move to: Qualification in progress" hint="Send the first WhatsApp message above. Once it's sent, click below to advance." disabled={p.pending} onClick={() => p.onAdvance("qualification")} />;
    case "qualification":
      return <SimpleAdvance label="Mark Qualified" hint="Patient has shown intent (asked about price, doctor, availability, or shared more detail)." disabled={p.pending} onClick={() => p.onAdvance("qualified")} />;
    case "qualified":
      return <SymptomsForm lead={lead} pending={p.pending} onAdvance={p.onAdvance} />;
    case "details_collected":
      return <AppointmentForm lead={lead} doctors={p.doctors} pending={p.pending} onAdvance={p.onAdvance} />;
    case "appointment_proposed":
      return <ConfirmAppointment lead={lead} pending={p.pending} onConfirm={p.onConfirmAppointment} onAdvance={p.onAdvance} />;
    case "payment_pending":
      return <PaymentForm lead={lead} pending={p.pending} onAttachPayment={p.onAttachPayment} onMarkPaid={p.onMarkPaid} onAdvance={p.onAdvance} />;
    case "payment_received":
      return <ZoomForm lead={lead} pending={p.pending} onAttachZoom={p.onAttachZoom} onAdvance={p.onAdvance} />;
    case "zoom_scheduled":
      return <SimpleAdvance label="Move to: Prescription" hint="Consult is done. Time to share the doctor's prescription with the patient." disabled={p.pending} onClick={() => p.onAdvance("prescription_pending")} />;
    case "prescription_pending":
      return <PrescriptionForm lead={lead} pending={p.pending} onAttachPrescription={p.onAttachPrescription} onMarkCompleted={p.onMarkCompleted} />;
    case "completed":
      return <p className="text-[13px] text-[#5b6360]">This lead is completed.</p>;
    case "lost":
      return <p className="text-[13px] text-[#5b6360]">Lead marked lost{lead.lostReason ? ` — ${lead.lostReason}` : ""}.</p>;
  }
}

function SimpleAdvance({ label, hint, disabled, onClick }: { label: string; hint: string; disabled: boolean; onClick: () => void }) {
  return (
    <div className="space-y-2">
      <p className="text-[12.5px] text-[#3b423f] leading-snug">{hint}</p>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#173f45] text-white hover:bg-[#1d6b62] disabled:opacity-50"
      >
        {label} →
      </button>
    </div>
  );
}

function SymptomsForm({ lead, pending, onAdvance }: { lead: LeadCard; pending: boolean; onAdvance: Props["onAdvance"] }) {
  const [summary, setSummary] = useState(lead.symptomsSummary ?? "");
  const [reports, setReports] = useState((lead.reportLinks ?? []).join("\n"));
  return (
    <div className="space-y-2">
      <Field label="Symptoms summary">
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          rows={3}
          placeholder="Brief recap of what the patient described."
          className="w-full rounded-md border border-[#dde0d9] bg-white px-2.5 py-1.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1d6b62]/30"
        />
      </Field>
      <Field label="Report links / notes (one per line)">
        <textarea
          value={reports}
          onChange={(e) => setReports(e.target.value)}
          rows={2}
          placeholder="https://… or note where reports live"
          className="w-full rounded-md border border-[#dde0d9] bg-white px-2.5 py-1.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1d6b62]/30"
        />
      </Field>
      <button
        type="button"
        onClick={() =>
          onAdvance("details_collected", {
            symptomsSummary: summary,
            reportLinks: reports.split("\n").map((s) => s.trim()).filter(Boolean),
          })
        }
        disabled={pending || summary.trim().length < 5}
        className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#173f45] text-white hover:bg-[#1d6b62] disabled:opacity-50"
      >
        Save & move to: Assign doctor →
      </button>
    </div>
  );
}

function AppointmentForm({
  lead,
  doctors,
  pending,
  onAdvance,
}: {
  lead: LeadCard;
  doctors: Doctor[];
  pending: boolean;
  onAdvance: Props["onAdvance"];
}) {
  const initialDoctor = lead.appointment
    ? doctors.find((d) => d.name === lead.appointment!.doctorName)
    : undefined;
  const [doctorId, setDoctorId] = useState<string>(initialDoctor?.id ?? "");
  const [doctorName, setDoctorName] = useState(lead.appointment?.doctorName ?? "");
  const [specialty, setSpecialty] = useState(lead.appointment?.specialty ?? lead.specialty ?? "");
  const [scheduledFor, setScheduledFor] = useState(
    lead.appointment?.scheduledFor ? toLocalInput(lead.appointment.scheduledFor) : "",
  );
  const [fee, setFee] = useState(lead.appointment?.fee ?? "₹2500");

  function pickDoctor(id: string) {
    setDoctorId(id);
    if (id === "") {
      setDoctorName("");
      return;
    }
    const doc = doctors.find((d) => d.id === id);
    if (!doc) return;
    setDoctorName(doc.name);
    if (doc.department) setSpecialty(doc.department);
    if (doc.consultationFee) setFee(doc.consultationFee);
  }

  const selectedDoctor = doctors.find((d) => d.id === doctorId);
  const ready = doctorName.trim() && specialty.trim() && scheduledFor && fee.trim();

  return (
    <div className="space-y-2">
      <Field label="Doctor">
        {doctors.length === 0 ? (
          <div className="text-[12.5px] text-[#8a4f1f] bg-[#fff1d6] border border-[#f0d9a8] rounded-md px-2.5 py-1.5">
            No doctors in master yet. Add one in the <span className="font-medium">Doctors</span> tab first.
          </div>
        ) : (
          <select
            value={doctorId}
            onChange={(e) => pickDoctor(e.target.value)}
            className="board-input"
          >
            <option value="">Select a doctor…</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {d.department}
                {d.consultationFee ? ` · ${d.consultationFee}` : ""}
              </option>
            ))}
          </select>
        )}
      </Field>

      {selectedDoctor ? (
        <div className="rounded-md bg-[#f7f8f6] border border-[#e6e7e3] px-3 py-2 text-[12px] text-[#3b423f] space-y-0.5">
          {selectedDoctor.qualification ? (
            <div><span className="text-[#7a807d]">Qual:</span> {selectedDoctor.qualification}</div>
          ) : null}
          {selectedDoctor.yearsExperience !== undefined ? (
            <div><span className="text-[#7a807d]">Experience:</span> {selectedDoctor.yearsExperience} years</div>
          ) : null}
          {selectedDoctor.preferredDays.length || selectedDoctor.preferredTimeSlot ? (
            <div>
              <span className="text-[#7a807d]">Avail:</span>{" "}
              {selectedDoctor.preferredDays.join(" · ") || "—"}
              {selectedDoctor.preferredTimeSlot ? ` · ${selectedDoctor.preferredTimeSlot}` : ""}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-2">
        <Field label="Specialty">
          <input value={specialty} onChange={(e) => setSpecialty(e.target.value)} className="board-input" />
        </Field>
        <Field label="Fee">
          <input value={fee} onChange={(e) => setFee(e.target.value)} className="board-input" />
        </Field>
        <Field label="Date & time">
          <input
            type="datetime-local"
            value={scheduledFor}
            onChange={(e) => setScheduledFor(e.target.value)}
            className="board-input"
          />
        </Field>
      </div>
      <p className="text-[11.5px] text-[#7a807d]">After saving, draft a &ldquo;doctor proposed&rdquo; message in the conversation panel and send it.</p>
      <button
        type="button"
        onClick={() =>
          onAdvance("appointment_proposed", {
            appointment: {
              doctorName: doctorName.trim(),
              specialty: specialty.trim(),
              scheduledFor: new Date(scheduledFor).toISOString(),
              fee: fee.trim(),
              patientConfirmed: false,
            },
          })
        }
        disabled={pending || !ready}
        className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#173f45] text-white hover:bg-[#1d6b62] disabled:opacity-50"
      >
        Save & move to: Appointment proposed →
      </button>
    </div>
  );
}

function ConfirmAppointment({ lead, pending, onConfirm, onAdvance }: { lead: LeadCard; pending: boolean; onConfirm: Props["onConfirmAppointment"]; onAdvance: Props["onAdvance"] }) {
  const a = lead.appointment;
  if (!a) return <p className="text-[13px] text-[#a9353f]">No appointment data — go back to Assign doctor.</p>;
  const when = new Date(a.scheduledFor).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  return (
    <div className="space-y-2">
      <div className="text-[13px] text-[#3b423f] space-y-0.5">
        <div><span className="text-[#7a807d]">Doctor:</span> {a.doctorName} ({a.specialty})</div>
        <div><span className="text-[#7a807d]">Slot:</span> {when}</div>
        <div><span className="text-[#7a807d]">Fee:</span> {a.fee}</div>
        <div className="text-[#7a807d] mt-1">Patient confirmed: {a.patientConfirmed ? "yes ✓" : "not yet"}</div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onConfirm(true)}
          disabled={pending || a.patientConfirmed}
          className="text-[12.5px] font-medium px-2.5 py-1 rounded-md border border-[#1d6b62] text-[#1d6b62] hover:bg-[#e6f0ee] disabled:opacity-50"
        >
          Mark confirmed by patient
        </button>
        <button
          type="button"
          onClick={() => onAdvance("payment_pending")}
          disabled={pending || !a.patientConfirmed}
          className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#173f45] text-white hover:bg-[#1d6b62] disabled:opacity-50"
        >
          Move to: Payment pending →
        </button>
      </div>
    </div>
  );
}

const DEFAULT_RAZORPAY_LINK = process.env.NEXT_PUBLIC_RAZORPAY_LINK ?? "";

function PaymentForm({ lead, pending, onAttachPayment, onMarkPaid, onAdvance }: { lead: LeadCard; pending: boolean; onAttachPayment: Props["onAttachPayment"]; onMarkPaid: Props["onMarkPaid"]; onAdvance: Props["onAdvance"] }) {
  const [link, setLink] = useState(lead.payment?.razorpayLink ?? DEFAULT_RAZORPAY_LINK);
  const [amount, setAmount] = useState(lead.payment?.amount ?? lead.appointment?.fee ?? "");
  return (
    <div className="space-y-2">
      <Field label="Razorpay link">
        <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://rzp.io/l/…" className="w-full rounded-md border border-[#dde0d9] bg-white px-2.5 py-1.5 text-[13px]" />
      </Field>
      <Field label="Amount">
        <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="₹2500" className="w-full rounded-md border border-[#dde0d9] bg-white px-2.5 py-1.5 text-[13px]" />
      </Field>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onAttachPayment(link, amount)}
          disabled={pending || !link.trim() || !amount.trim()}
          className="text-[12.5px] font-medium px-2.5 py-1 rounded-md border border-[#dde0d9] bg-white hover:bg-[#f0f1ec] disabled:opacity-50"
        >
          Save link
        </button>
        <button
          type="button"
          onClick={() => onMarkPaid()}
          disabled={pending || !lead.payment?.razorpayLink}
          className="text-[12.5px] font-medium px-2.5 py-1 rounded-md border border-[#1d6b62] text-[#1d6b62] hover:bg-[#e6f0ee] disabled:opacity-50"
        >
          Mark payment received
        </button>
        <button
          type="button"
          onClick={() => onAdvance("payment_received")}
          disabled={pending || !lead.payment?.receivedAt}
          className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#173f45] text-white hover:bg-[#1d6b62] disabled:opacity-50"
        >
          Move to: Schedule call →
        </button>
      </div>
      <p className="text-[11.5px] text-[#7a807d]">Tip: paste the Razorpay link, draft a payment-request message above, and send it. Once Razorpay confirms, click &ldquo;Mark payment received&rdquo;.</p>
    </div>
  );
}

function ZoomForm({ lead, pending, onAttachZoom, onAdvance }: { lead: LeadCard; pending: boolean; onAttachZoom: Props["onAttachZoom"]; onAdvance: Props["onAdvance"] }) {
  const [link, setLink] = useState(lead.zoom?.link ?? "");
  return (
    <div className="space-y-2">
      <Field label="Zoom meeting link">
        <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://zoom.us/j/…" className="w-full rounded-md border border-[#dde0d9] bg-white px-2.5 py-1.5 text-[13px]" />
      </Field>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onAttachZoom(link)}
          disabled={pending || !link.trim()}
          className="text-[12.5px] font-medium px-2.5 py-1 rounded-md border border-[#dde0d9] bg-white hover:bg-[#f0f1ec] disabled:opacity-50"
        >
          Save Zoom link
        </button>
        <button
          type="button"
          onClick={() => onAdvance("zoom_scheduled")}
          disabled={pending || !lead.zoom?.link}
          className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#173f45] text-white hover:bg-[#1d6b62] disabled:opacity-50"
        >
          Move to: Zoom scheduled →
        </button>
      </div>
    </div>
  );
}

function PrescriptionForm({
  lead,
  pending,
  onAttachPrescription,
  onMarkCompleted,
}: {
  lead: LeadCard;
  pending: boolean;
  onAttachPrescription: Props["onAttachPrescription"];
  onMarkCompleted: Props["onMarkCompleted"];
}) {
  const [link, setLink] = useState(lead.prescription?.link ?? "");
  const [notes, setNotes] = useState(lead.prescription?.notes ?? "");
  const sent = Boolean(lead.prescription?.sentAt);

  return (
    <div className="space-y-2">
      <Field label="Prescription link (Drive / DocSign / shareable URL)">
        <input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://…"
          className="board-input"
        />
      </Field>
      <Field label="Doctor's notes / summary">
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Key prescriptions, follow-up advice, anything to relay to the patient."
          className="board-input"
        />
      </Field>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onAttachPrescription(link, notes)}
          disabled={pending || (!link.trim() && !notes.trim())}
          className="text-[12.5px] font-medium px-2.5 py-1 rounded-md border border-[#1d6b62] text-[#1d6b62] hover:bg-[#e6f0ee] disabled:opacity-50"
        >
          {sent ? "Update & resend" : "Save & mark sent"}
        </button>
        <button
          type="button"
          onClick={() => onMarkCompleted()}
          disabled={pending || !sent}
          className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#173f45] text-white hover:bg-[#1d6b62] disabled:opacity-50"
        >
          Mark Completed →
        </button>
      </div>
      {sent ? (
        <p className="text-[11.5px] text-[#1d6b62]">
          Prescription marked sent at {new Date(lead.prescription!.sentAt!).toLocaleString("en-IN")}.
        </p>
      ) : (
        <p className="text-[11.5px] text-[#7a807d]">
          Tip: paste the prescription link above, draft the WhatsApp message in the conversation panel, send it, then click &ldquo;Save &amp; mark sent&rdquo;.
        </p>
      )}
    </div>
  );
}

function LostFooter({ pending, onMarkLost, laneId }: { pending: boolean; onMarkLost: Props["onMarkLost"]; laneId: LaneId }) {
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
      <span className="block text-[11px] font-medium uppercase tracking-wide text-[#7a807d] mb-0.5">{label}</span>
      {children}
    </label>
  );
}

function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => `${n}`.padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
