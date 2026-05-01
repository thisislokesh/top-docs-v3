"use client";

import { useMemo, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  Clipboard,
  ExternalLink,
  FileText,
  MailCheck,
  MessageCircle,
  Phone,
  Plus,
} from "lucide-react";
import {
  doctorSlots,
  Lead,
  messageTemplates,
  renderTemplate,
} from "@/lib/ops-data";

type ChecklistItem = {
  label: string;
  done: boolean;
};

export function LeadWorkbench({ lead }: { lead: Lead }) {
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    messageTemplates[0].id,
  );
  const [selectedSlotId, setSelectedSlotId] = useState(doctorSlots[0].id);
  const [copied, setCopied] = useState(false);
  const [markedSent, setMarkedSent] = useState(false);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { label: "Intake received", done: true },
    { label: "Email alert sent to ops team", done: lead.emailNotified },
    { label: "First WhatsApp response sent", done: lead.stage !== "New request" },
    { label: "Reports requested", done: lead.reports.some((r) => r.includes("received")) },
    { label: "Doctor matched", done: ["Slot offered", "Payment pending", "Paid", "Zoom scheduled"].includes(lead.stage) },
    { label: "Payment link sent", done: ["Payment pending", "Paid", "Zoom scheduled"].includes(lead.stage) },
    { label: "Payment confirmed", done: ["Paid", "Zoom scheduled"].includes(lead.stage) },
    { label: "Zoom link sent", done: lead.stage === "Zoom scheduled" },
  ]);

  const selectedTemplate = messageTemplates.find(
    (template) => template.id === selectedTemplateId,
  ) ?? messageTemplates[0];
  const selectedSlot =
    doctorSlots.find((slot) => slot.id === selectedSlotId) ?? doctorSlots[0];

  const renderedMessage = useMemo(
    () => renderTemplate(selectedTemplate, lead, selectedSlot),
    [lead, selectedSlot, selectedTemplate],
  );

  const whatsappUrl = `https://wa.me/${lead.phone.replace(/\D/g, "")}?text=${encodeURIComponent(renderedMessage)}`;

  async function copyMessage() {
    await navigator.clipboard.writeText(renderedMessage);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  function toggleChecklist(index: number) {
    setChecklist((items) =>
      items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, done: !item.done } : item,
      ),
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr_0.95fr]">
      <section className="border border-[#dfe6df] bg-white">
        <div className="border-b border-[#dfe6df] px-5 py-4">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#8f2f38]">
            Patient
          </p>
          <h2 className="mt-1 text-xl font-semibold text-[#12363c]">
            {lead.patientName}
          </h2>
        </div>
        <div className="grid gap-5 p-5">
          <div className="grid gap-3 text-sm">
            {[
              ["Phone", lead.phone],
              ["Age", lead.age],
              ["City", lead.city],
              ["Specialty", lead.specialty],
              ["Source", lead.source],
              ["Created", lead.createdAt],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <span className="text-[#7a8d89]">{label}</span>
                <span className="text-right font-semibold text-[#344643]">
                  {value}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#edf1ed] pt-5">
            <h3 className="font-semibold text-[#12363c]">Case details</h3>
            <dl className="mt-3 grid gap-4 text-sm leading-6">
              <div>
                <dt className="font-semibold text-[#526260]">Concern</dt>
                <dd className="text-[#344643]">{lead.concern}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#526260]">Diagnosis</dt>
                <dd className="text-[#344643]">{lead.diagnosis}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#526260]">
                  Suggested treatment
                </dt>
                <dd className="text-[#344643]">{lead.suggestedTreatment}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#526260]">
                  Decision needed
                </dt>
                <dd className="text-[#344643]">{lead.decisionNeeded}</dd>
              </div>
            </dl>
          </div>

          <div className="border-t border-[#edf1ed] pt-5">
            <h3 className="font-semibold text-[#12363c]">Reports</h3>
            <div className="mt-3 grid gap-2">
              {lead.reports.map((report) => (
                <div
                  key={report}
                  className="flex items-center gap-2 text-sm text-[#344643]"
                >
                  <FileText className="text-[#1d6b62]" size={15} />
                  {report}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border border-[#dfe6df] bg-white">
        <div className="border-b border-[#dfe6df] px-5 py-4">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#8f2f38]">
            Workbench
          </p>
          <h2 className="mt-1 text-xl font-semibold text-[#12363c]">
            Next action: {lead.nextAction}
          </h2>
        </div>

        <div className="grid gap-6 p-5">
          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="font-semibold text-[#12363c]">
                Workflow checklist
              </h3>
              <span className="rounded-lg bg-[#f7f8f6] px-2 py-1 text-xs font-semibold text-[#526260]">
                {checklist.filter((item) => item.done).length}/{checklist.length}
              </span>
            </div>
            <div className="grid gap-2">
              {checklist.map((item, index) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => toggleChecklist(index)}
                  className="flex min-h-10 items-center gap-3 rounded-lg border border-[#dfe6df] bg-[#f7f8f6] px-3 py-2 text-left text-sm font-medium text-[#344643] transition hover:border-[#1d6b62]"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      item.done
                        ? "border-[#1d6b62] bg-[#1d6b62] text-white"
                        : "border-[#b9c8c5] bg-white text-transparent"
                    }`}
                  >
                    <CheckCircle2 size={14} aria-hidden="true" />
                  </span>
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#edf1ed] pt-5">
            <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-semibold text-[#12363c]">
                WhatsApp composer
              </h3>
              <select
                value={selectedTemplateId}
                onChange={(event) => {
                  setSelectedTemplateId(event.target.value);
                  setMarkedSent(false);
                }}
                className="h-10 rounded-lg border border-[#cbd8d5] bg-white px-3 text-sm font-medium text-[#344643] outline-none focus:border-[#1d6b62]"
              >
                {messageTemplates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              value={renderedMessage}
              readOnly
              className="min-h-40 w-full rounded-lg border border-[#cbd8d5] bg-[#fbfcfb] px-3 py-3 text-sm leading-6 text-[#344643] outline-none"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyMessage}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#b9c8c5] bg-white px-4 text-sm font-semibold text-[#12363c] transition hover:border-[#12363c]"
              >
                <Clipboard size={16} aria-hidden="true" />
                {copied ? "Copied" : "Copy message"}
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#12363c] px-4 text-sm font-semibold text-white transition hover:bg-[#0d2c31]"
              >
                <MessageCircle size={16} aria-hidden="true" />
                Open WhatsApp
                <ExternalLink size={14} aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setMarkedSent(true)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#1d6b62] bg-[#ecf8f4] px-4 text-sm font-semibold text-[#1d6b62] transition hover:bg-[#ddf1eb]"
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                {markedSent ? "Marked sent" : "Mark sent"}
              </button>
            </div>
          </div>

          <div className="border-t border-[#edf1ed] pt-5">
            <h3 className="font-semibold text-[#12363c]">Internal notes</h3>
            <div className="mt-3 grid gap-2">
              {lead.notes.map((note) => (
                <div
                  key={note}
                  className="rounded-lg border border-[#dfe6df] bg-[#f7f8f6] p-3 text-sm leading-6 text-[#344643]"
                >
                  {note}
                </div>
              ))}
              <button
                type="button"
                className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-lg border border-dashed border-[#b9c8c5] px-3 text-sm font-semibold text-[#526260]"
              >
                <Plus size={15} aria-hidden="true" />
                Add note
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="border border-[#dfe6df] bg-white">
        <div className="border-b border-[#dfe6df] px-5 py-4">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#8f2f38]">
            Booking
          </p>
          <h2 className="mt-1 text-xl font-semibold text-[#12363c]">
            Availability and status
          </h2>
        </div>
        <div className="grid gap-5 p-5">
          <div>
            <h3 className="font-semibold text-[#12363c]">Doctor slots</h3>
            <div className="mt-3 grid gap-3">
              {doctorSlots.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSelectedSlotId(slot.id)}
                  className={`rounded-lg border p-4 text-left transition ${
                    selectedSlotId === slot.id
                      ? "border-[#1d6b62] bg-[#ecf8f4]"
                      : "border-[#dfe6df] bg-[#f7f8f6] hover:border-[#1d6b62]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#12363c]">
                        {slot.doctor}
                      </p>
                      <p className="mt-1 text-sm text-[#526260]">
                        {slot.credential}
                      </p>
                    </div>
                    <span className="rounded-lg bg-white px-2 py-1 text-xs font-semibold text-[#8f2f38]">
                      {slot.status}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-[#344643]">
                    <span className="rounded-lg bg-white px-2 py-1">
                      {slot.specialty}
                    </span>
                    <span className="rounded-lg bg-white px-2 py-1">
                      {slot.availability}
                    </span>
                    <span className="rounded-lg bg-white px-2 py-1">
                      {slot.fee}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 border-t border-[#edf1ed] pt-5">
            <button className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#12363c] px-4 text-sm font-semibold text-white transition hover:bg-[#0d2c31]">
              <CalendarCheck size={16} aria-hidden="true" />
              Offer this slot
            </button>
            <button className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#b9c8c5] bg-white px-4 text-sm font-semibold text-[#12363c] transition hover:border-[#12363c]">
              <Phone size={16} aria-hidden="true" />
              Mark payment sent
            </button>
            <button className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#b9c8c5] bg-white px-4 text-sm font-semibold text-[#12363c] transition hover:border-[#12363c]">
              <MailCheck size={16} aria-hidden="true" />
              Add Zoom link
            </button>
          </div>

          <div className="border-t border-[#edf1ed] pt-5">
            <h3 className="font-semibold text-[#12363c]">Timeline</h3>
            <div className="mt-3 grid gap-3">
              {lead.timeline.map((event) => (
                <div key={`${event.time}-${event.title}`} className="flex gap-3">
                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#1d6b62]" />
                  <div>
                    <p className="text-sm font-semibold text-[#12363c]">
                      {event.title}
                    </p>
                    <p className="text-xs font-medium text-[#7a8d89]">
                      {event.time}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-[#526260]">
                      {event.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
