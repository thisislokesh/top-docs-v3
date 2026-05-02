"use client";

import { useState } from "react";
import type { Doctor } from "@/lib/board/types";
import type { DoctorInput } from "../actions";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type Props = {
  doctor: Doctor | "new";
  pending: boolean;
  onClose: () => void;
  onSave: (input: DoctorInput, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

export function DoctorDrawer({ doctor, pending, onClose, onSave, onDelete }: Props) {
  const isNew = doctor === "new";
  const initial = isNew ? null : doctor;

  const [name, setName] = useState(initial?.name ?? "");
  const [department, setDepartment] = useState(initial?.department ?? "");
  const [hospital, setHospital] = useState(initial?.hospital ?? "");
  const [qualification, setQualification] = useState(initial?.qualification ?? "");
  const [yearsExperience, setYearsExperience] = useState<string>(
    initial?.yearsExperience !== undefined ? String(initial.yearsExperience) : "",
  );
  const [expertise, setExpertise] = useState(initial?.expertise ?? "");
  const [preferredDays, setPreferredDays] = useState<string[]>(initial?.preferredDays ?? []);
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(initial?.preferredTimeSlot ?? "");
  const [consultationFee, setConsultationFee] = useState(initial?.consultationFee ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [agreementLink, setAgreementLink] = useState(initial?.agreementLink ?? "");
  const [agreementSignedAt, setAgreementSignedAt] = useState(
    initial?.agreementSignedAt ? initial.agreementSignedAt.slice(0, 10) : "",
  );
  const [notes, setNotes] = useState(initial?.notes ?? "");

  const ready = name.trim() && department.trim();

  function toggleDay(day: string) {
    setPreferredDays((cur) => (cur.includes(day) ? cur.filter((d) => d !== day) : [...cur, day]));
  }

  async function handleSave() {
    const input: DoctorInput = {
      name: name.trim(),
      department: department.trim(),
      hospital: hospital.trim() || undefined,
      qualification: qualification.trim() || undefined,
      yearsExperience: yearsExperience.trim() ? Number(yearsExperience) : undefined,
      expertise: expertise.trim() || undefined,
      preferredDays,
      preferredTimeSlot: preferredTimeSlot.trim() || undefined,
      consultationFee: consultationFee.trim() || undefined,
      phone: phone.replace(/[^\d]/g, "") || undefined,
      email: email.trim() || undefined,
      agreementLink: agreementLink.trim() || undefined,
      agreementSignedAt: agreementSignedAt ? new Date(agreementSignedAt).toISOString() : undefined,
      notes: notes.trim() || undefined,
    };
    await onSave(input, isNew ? undefined : initial!.id);
  }

  return (
    <>
      <div className="fixed inset-0 bg-[#172321]/30 backdrop-blur-[1px] z-30" onClick={onClose} />
      <aside
        className="fixed right-0 top-0 h-screen w-full sm:w-[560px] bg-white border-l border-[#dde0d9] shadow-xl z-40 flex flex-col"
        role="dialog"
      >
        <header className="border-b border-[#e6e7e3] px-5 py-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wide text-[#5b6360]">{isNew ? "Add doctor" : "Edit doctor"}</div>
            <h2 className="text-[17px] font-semibold text-[#172321]">{isNew ? "New doctor" : initial!.name}</h2>
          </div>
          <button onClick={onClose} className="text-[#5b6360] hover:text-[#172321] px-2 py-1 rounded-md hover:bg-[#f0f1ec]">✕</button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <Section title="Identity">
            <Grid>
              <Field label="Full name *">
                <input value={name} onChange={(e) => setName(e.target.value)} className="board-input" />
              </Field>
              <Field label="Department *">
                <input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Cardiology, Gastro, …" className="board-input" />
              </Field>
            </Grid>
            <Field label="Hospital affiliation">
              <input value={hospital} onChange={(e) => setHospital(e.target.value)} placeholder="AIIMS Delhi, PGIMER Chandigarh, Tata Memorial, …" className="board-input" />
            </Field>
          </Section>

          <Section title="Credentials">
            <Field label="Qualification">
              <input value={qualification} onChange={(e) => setQualification(e.target.value)} placeholder="MBBS, MD, DM (Cardiology)" className="board-input" />
            </Field>
            <Grid>
              <Field label="Years of experience">
                <input value={yearsExperience} onChange={(e) => setYearsExperience(e.target.value.replace(/[^\d]/g, ""))} placeholder="12" className="board-input" />
              </Field>
              <Field label="Consultation fee">
                <input value={consultationFee} onChange={(e) => setConsultationFee(e.target.value)} placeholder="₹2500" className="board-input" />
              </Field>
            </Grid>
            <Field label="Areas of expertise">
              <textarea rows={2} value={expertise} onChange={(e) => setExpertise(e.target.value)} placeholder="Sub-specialties, focus areas, conditions handled" className="board-input" />
            </Field>
          </Section>

          <Section title="Availability">
            <Field label="Preferred days">
              <div className="flex flex-wrap gap-1.5">
                {DAYS.map((d) => {
                  const on = preferredDays.includes(d);
                  return (
                    <button
                      type="button"
                      key={d}
                      onClick={() => toggleDay(d)}
                      className={`text-[12px] px-2.5 py-1 rounded-full border transition ${
                        on
                          ? "bg-[#1d6b62] text-white border-[#1d6b62]"
                          : "bg-white text-[#3b423f] border-[#dde0d9] hover:border-[#1d6b62]/50"
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </Field>
            <Field label="Preferred time slot">
              <input value={preferredTimeSlot} onChange={(e) => setPreferredTimeSlot(e.target.value)} placeholder="6:00 PM – 9:00 PM" className="board-input" />
            </Field>
          </Section>

          <Section title="Contact">
            <Grid>
              <Field label="Phone (WhatsApp)">
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9198…" className="board-input" />
              </Field>
              <Field label="Email">
                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="board-input" />
              </Field>
            </Grid>
          </Section>

          <Section title="Onboarding agreement">
            <Field label="Signed agreement link (Drive / Notion / S3)">
              <input value={agreementLink} onChange={(e) => setAgreementLink(e.target.value)} placeholder="https://…" className="board-input" />
            </Field>
            <Field label="Signed on">
              <input type="date" value={agreementSignedAt} onChange={(e) => setAgreementSignedAt(e.target.value)} className="board-input" />
            </Field>
            <p className="text-[11.5px] text-[#7a807d]">
              Paste a shareable link for now. Direct file upload comes once we wire object storage.
            </p>
          </Section>

          <Section title="Notes">
            <Field label="Internal notes">
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything the ops team should know" className="board-input" />
            </Field>
          </Section>
        </div>

        <footer className="border-t border-[#e6e7e3] px-5 py-3 bg-[#f7f8f6] flex items-center justify-between">
          {!isNew ? (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Remove ${initial!.name} from the doctor master?`)) {
                  onDelete(initial!.id);
                }
              }}
              disabled={pending}
              className="text-[12.5px] font-medium px-2.5 py-1.5 rounded-md text-[#a9353f] hover:bg-[#fce6e8]"
            >
              Delete
            </button>
          ) : <span />}
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="text-[13px] px-3 py-1.5 rounded-md border border-[#dde0d9] bg-white hover:bg-[#f0f1ec]">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={pending || !ready}
              className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#1d6b62] text-white hover:bg-[#173f45] disabled:opacity-50"
            >
              {isNew ? "Create doctor" : "Save changes"}
            </button>
          </div>
        </footer>
      </aside>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[#5b6360]">{title}</h3>
      <div className="space-y-2 rounded-lg border border-[#e6e7e3] bg-white p-3">{children}</div>
    </section>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-2">{children}</div>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[11px] font-medium uppercase tracking-wide text-[#7a807d] mb-1">{label}</span>
      {children}
    </label>
  );
}
