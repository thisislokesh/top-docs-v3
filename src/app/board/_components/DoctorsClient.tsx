"use client";

import { useState, useTransition } from "react";
import type { Doctor } from "@/lib/board/types";
import { createDoctor, deleteDoctor, type DoctorInput, updateDoctor } from "../actions";
import { DoctorDrawer } from "./DoctorDrawer";

export function DoctorsClient({ initial }: { initial: Doctor[] }) {
  const [doctors, setDoctors] = useState<Doctor[]>(initial);
  const [editing, setEditing] = useState<Doctor | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function flash(m: string) {
    setToast(m);
    setTimeout(() => setToast((cur) => (cur === m ? null : cur)), 1800);
  }

  function applyBoard(doctorsUpdated: Doctor[]) {
    setDoctors(doctorsUpdated);
  }

  async function handleSave(input: DoctorInput, id?: string): Promise<void> {
    await new Promise<void>((resolve) => {
      startTransition(async () => {
        setError(null);
        try {
          const board = id ? await updateDoctor(id, input) : await createDoctor(input);
          applyBoard(board.doctors);
          setEditing(null);
          flash(id ? "Doctor updated" : "Doctor added");
        } catch (e) {
          setError(e instanceof Error ? e.message : String(e));
        } finally {
          resolve();
        }
      });
    });
  }

  async function handleDelete(id: string): Promise<void> {
    await new Promise<void>((resolve) => {
      startTransition(async () => {
        setError(null);
        try {
          const board = await deleteDoctor(id);
          applyBoard(board.doctors);
          setEditing(null);
          flash("Doctor removed");
        } catch (e) {
          setError(e instanceof Error ? e.message : String(e));
        } finally {
          resolve();
        }
      });
    });
  }

  return (
    <>
      <header className="bg-[var(--color-surface)] border-b border-[var(--color-line)]">
        <div className="px-7 py-6 flex items-end gap-4">
          <div>
            <div className="label-mono">Doctors</div>
            <h1
              className="font-display text-[34px] leading-[1] text-[var(--color-ink)] mt-1"
              style={{ fontStyle: "italic", fontWeight: 400 }}
            >
              Master Repository
            </h1>
            <p className="text-[12.5px] text-[var(--color-ink-soft)] mt-1.5">
              Onboarding, credentials, availability, and contact for every consulting specialist.
            </p>
          </div>
          <div className="ml-auto">
            <button
              type="button"
              onClick={() => setEditing("new")}
              className="text-[13px] font-medium px-3.5 py-2 rounded-md bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-deep)] transition"
            >
              + Add doctor
            </button>
          </div>
        </div>
      </header>

      {error ? (
        <div className="bg-[#fce6e8] border-b border-[#f0b6bc] text-[#7a1b24] text-[13px] px-6 py-2 flex items-center gap-3">
          <span>⚠ {error}</span>
          <button className="ml-auto text-[12px] underline" onClick={() => setError(null)}>dismiss</button>
        </div>
      ) : null}

      <main className="flex-1 overflow-y-auto p-6">
        {doctors.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#dde0d9] bg-white p-10 text-center text-[13px] text-[#5b6360]">
            No doctors onboarded yet. Click <span className="font-medium">+ Add doctor</span> to begin.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {doctors.map((d) => (
              <DoctorCard key={d.id} doctor={d} onEdit={() => setEditing(d)} />
            ))}
          </div>
        )}
      </main>

      {editing ? (
        <DoctorDrawer
          key={editing === "new" ? "new" : editing.id}
          doctor={editing}
          pending={pending}
          onClose={() => setEditing(null)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      ) : null}

      {toast ? (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] bg-[#172321] text-white text-[13px] px-3 py-2 rounded-md shadow-lg">
          {toast}
        </div>
      ) : null}
    </>
  );
}

function DoctorCard({ doctor, onEdit }: { doctor: Doctor; onEdit: () => void }) {
  const agreementOk = Boolean(doctor.agreementLink);
  return (
    <button
      type="button"
      onClick={onEdit}
      className="text-left rounded-xl border border-[#e6e7e3] bg-white p-4 hover:shadow-md hover:border-[#1d6b62]/60 transition"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-semibold text-[15px] text-[#172321]">{doctor.name}</div>
          <div className="text-[12px] uppercase tracking-wide text-[#5b6360] mt-0.5">{doctor.department}</div>
          {doctor.hospital ? (
            <div className="text-[11.5px] text-[#3b423f] mt-0.5">{doctor.hospital}</div>
          ) : null}
        </div>
        <span
          className={`text-[10.5px] font-medium px-2 py-0.5 rounded-full ${
            agreementOk ? "bg-[#e6f0ee] text-[#1d6b62]" : "bg-[#fff1d6] text-[#8a4f1f]"
          }`}
        >
          {agreementOk ? "agreement on file" : "agreement pending"}
        </span>
      </div>

      <div className="mt-3 space-y-1.5 text-[12.5px] text-[#3b423f]">
        {doctor.qualification ? (
          <p><span className="text-[#7a807d]">Qual:</span> {doctor.qualification}</p>
        ) : null}
        {doctor.yearsExperience !== undefined ? (
          <p><span className="text-[#7a807d]">Experience:</span> {doctor.yearsExperience} years</p>
        ) : null}
        {doctor.expertise ? (
          <p className="line-clamp-2"><span className="text-[#7a807d]">Expertise:</span> {doctor.expertise}</p>
        ) : null}
      </div>

      <div className="mt-3 pt-3 border-t border-[#f0f1ec] grid grid-cols-2 gap-x-3 gap-y-1.5 text-[12px]">
        <Detail label="Days">{doctor.preferredDays.length ? doctor.preferredDays.join(" · ") : "—"}</Detail>
        <Detail label="Time">{doctor.preferredTimeSlot || "—"}</Detail>
        <Detail label="Fee">{doctor.consultationFee || "—"}</Detail>
        <Detail label="Contact">{doctor.phone ? `wa.me/${doctor.phone}` : "—"}</Detail>
      </div>
    </button>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10.5px] uppercase tracking-wide text-[#7a807d]">{label}</div>
      <div className="text-[#172321] mt-0.5 truncate">{children}</div>
    </div>
  );
}
