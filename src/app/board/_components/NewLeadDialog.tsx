"use client";

import { useState } from "react";
import type { LeadSource } from "@/lib/board/types";

type Props = {
  pending: boolean;
  onClose: () => void;
  onCreate: (input: {
    patientName: string;
    phone: string;
    email?: string;
    city?: string;
    specialty?: string;
    concern: string;
    source: LeadSource;
    initialInboundMessage?: string;
  }) => Promise<void>;
};

export function NewLeadDialog({ pending, onClose, onCreate }: Props) {
  const [patientName, setPatientName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [concern, setConcern] = useState("");
  const [source, setSource] = useState<LeadSource>("landing_form");
  const [initialInboundMessage, setInitialInboundMessage] = useState("");

  const ready = patientName.trim() && phone.replace(/\D/g, "").length >= 10 && concern.trim();

  return (
    <>
      <div className="fixed inset-0 bg-[#172321]/40 z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 grid place-items-center p-4">
        <div className="w-full max-w-[520px] rounded-xl bg-white border border-[#dde0d9] shadow-2xl overflow-hidden">
          <header className="px-5 py-3.5 border-b border-[#e6e7e3] flex items-center justify-between">
            <h2 className="font-semibold text-[16px]">Create new lead</h2>
            <button onClick={onClose} className="text-[#5b6360] hover:text-[#172321]">✕</button>
          </header>
          <div className="p-5 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Patient name *">
                <input value={patientName} onChange={(e) => setPatientName(e.target.value)} className="board-input" />
              </Field>
              <Field label="WhatsApp phone *">
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9198…" className="board-input" />
              </Field>
              <Field label="Email">
                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="board-input" />
              </Field>
              <Field label="City">
                <input value={city} onChange={(e) => setCity(e.target.value)} className="board-input" />
              </Field>
              <Field label="Specialty">
                <input value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder="Cardiology, Ortho, …" className="board-input" />
              </Field>
            </div>
            <Field label="Concern *">
              <textarea value={concern} onChange={(e) => setConcern(e.target.value)} rows={2} className="board-input" />
            </Field>
            <Field label="Source">
              <select value={source} onChange={(e) => setSource(e.target.value as LeadSource)} className="board-input">
                <option value="landing_form">Landing form (we reach out first)</option>
                <option value="direct_whatsapp">Direct WhatsApp (patient messaged us first)</option>
                <option value="manual">Manual / phone</option>
              </select>
            </Field>
            {source === "direct_whatsapp" ? (
              <Field label="Patient's first message (optional)">
                <textarea
                  value={initialInboundMessage}
                  onChange={(e) => setInitialInboundMessage(e.target.value)}
                  rows={2}
                  placeholder="What did the patient say in their first message?"
                  className="board-input"
                />
              </Field>
            ) : null}
          </div>
          <footer className="px-5 py-3 border-t border-[#e6e7e3] bg-[#f7f8f6] flex items-center justify-end gap-2">
            <button onClick={onClose} className="text-[13px] px-3 py-1.5 rounded-md border border-[#dde0d9] bg-white hover:bg-[#f0f1ec]">
              Cancel
            </button>
            <button
              disabled={pending || !ready}
              onClick={() =>
                onCreate({
                  patientName,
                  phone,
                  email: email || undefined,
                  city: city || undefined,
                  specialty: specialty || undefined,
                  concern,
                  source,
                  initialInboundMessage: source === "direct_whatsapp" ? initialInboundMessage : undefined,
                })
              }
              className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#1d6b62] text-white hover:bg-[#173f45] disabled:opacity-50"
            >
              Create lead
            </button>
          </footer>
        </div>
      </div>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[11px] font-medium uppercase tracking-wide text-[#7a807d] mb-1">{label}</span>
      {children}
    </label>
  );
}
