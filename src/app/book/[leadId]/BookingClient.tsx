"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Doctor, DoctorSlot } from "@/lib/board/types";
import { holdSlot } from "@/app/board/actions";

type DoctorWithSlots = { doctor: Doctor; slots: DoctorSlot[] };

const RAZORPAY_LINK =
  process.env.NEXT_PUBLIC_RAZORPAY_LINK ?? "https://razorpay.me/@topdocs";

function fmtSlot(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function BookingClient({
  leadId,
  doctors,
}: {
  leadId: string;
  doctors: DoctorWithSlots[];
}) {
  const router = useRouter();
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const selectedDoctor = useMemo(
    () => doctors.find((d) => d.doctor.id === selectedDoctorId)?.doctor,
    [doctors, selectedDoctorId],
  );

  const ready = Boolean(selectedDoctorId && selectedSlot);

  function pickDoctor(id: string) {
    setSelectedDoctorId(id);
    setSelectedSlot(null);
    setError(null);
  }

  function handleConfirm() {
    if (!selectedDoctorId || !selectedSlot) return;
    setError(null);
    startTransition(async () => {
      const res = await holdSlot(leadId, selectedDoctorId, selectedSlot);
      if (res.error) {
        setError(res.error);
        router.refresh();
        return;
      }
      // Open Razorpay in a new tab, then route to /confirmed thank-you state.
      window.open(RAZORPAY_LINK, "_blank", "noopener,noreferrer");
      router.push(`/book/${leadId}/confirmed`);
    });
  }

  return (
    <div className="mt-10 space-y-5">
      {doctors.map(({ doctor, slots }) => {
        const isSelected = selectedDoctorId === doctor.id;
        return (
          <article
            key={doctor.id}
            className={`rounded-2xl border bg-white transition overflow-hidden ${
              isSelected
                ? "border-[#0e4540] shadow-[0_0_0_3px_rgba(14,69,64,0.12)]"
                : "border-[#e5dfd1] hover:border-[#9caea9]"
            }`}
          >
            <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 sm:items-end">
              <div className="min-w-0">
                <div className="text-[10.5px] uppercase tracking-[0.16em] text-[#5b6e6a]">
                  {doctor.department}
                </div>
                <h2 className="font-display text-[22px] leading-[1.15] mt-1" style={{ fontStyle: "italic", fontWeight: 400 }}>
                  {doctor.name}
                </h2>
                {doctor.hospital ? (
                  <p className="mt-0.5 text-[13px] text-[#3b423f]">
                    <span className="text-[#5b6e6a]">at</span> {doctor.hospital}
                  </p>
                ) : null}
                {doctor.qualification ? (
                  <p className="mt-2 text-[12.5px] text-[#5b6e6a]">{doctor.qualification}</p>
                ) : null}
                {doctor.expertise ? (
                  <p className="mt-2 text-[13px] text-[#3b423f] leading-snug">
                    {doctor.expertise}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-col items-start sm:items-end gap-1">
                <div className="text-[11px] uppercase tracking-[0.14em] text-[#5b6e6a]">
                  Consultation fee
                </div>
                <div className="font-display text-[26px] text-[#0e4540]" style={{ fontWeight: 500 }}>
                  {doctor.consultationFee ?? "—"}
                </div>
                {doctor.yearsExperience !== undefined ? (
                  <div className="text-[11.5px] text-[#5b6e6a]">{doctor.yearsExperience} years experience</div>
                ) : null}
              </div>
            </div>

            <div className="border-t border-[#efe9da] bg-[#fbf9f4] px-5 sm:px-6 py-4">
              <div className="text-[11px] uppercase tracking-[0.14em] text-[#5b6e6a] mb-2">
                Available slots
              </div>
              {slots.length === 0 ? (
                <p className="text-[12.5px] text-[#9caea9] italic">
                  No slots in the next two weeks. Our concierge will reach out with options.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {slots.map((s) => {
                    const picked = isSelected && selectedSlot === s.startsAt;
                    return (
                      <button
                        key={s.startsAt}
                        type="button"
                        onClick={() => {
                          setSelectedDoctorId(doctor.id);
                          setSelectedSlot(s.startsAt);
                          setError(null);
                        }}
                        className={`text-[12.5px] px-3 py-1.5 rounded-full border transition ${
                          picked
                            ? "bg-[#0e4540] text-white border-[#0e4540]"
                            : "bg-white text-[#0c1f1c] border-[#e5dfd1] hover:border-[#0e4540]"
                        }`}
                      >
                        {fmtSlot(s.startsAt)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="px-5 sm:px-6 py-3 border-t border-[#efe9da] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => pickDoctor(doctor.id)}
                className={`text-[12.5px] font-medium ${
                  isSelected ? "text-[#0e4540]" : "text-[#5b6e6a] hover:text-[#0c1f1c]"
                }`}
              >
                {isSelected ? "Selected ✓" : "Choose this doctor"}
              </button>
              <span className="text-[11.5px] text-[#9caea9]">Slot held for 30 min after you click pay.</span>
            </div>
          </article>
        );
      })}

      {error ? (
        <div className="rounded-md border border-[#a9353f]/30 bg-[#fce6e8] text-[#7a1b24] text-[13px] px-4 py-3">
          {error}
        </div>
      ) : null}

      <div className="sticky bottom-4 z-10">
        <div className="rounded-2xl bg-[#0c1f1c] text-white shadow-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-[11px] uppercase tracking-[0.16em] text-[#9caea9]">
              {ready ? "Ready to confirm" : "Pick a doctor and slot"}
            </div>
            <div className="font-display text-[18px] mt-0.5" style={{ fontStyle: "italic", fontWeight: 400 }}>
              {selectedDoctor ? selectedDoctor.name : "—"}
              {selectedSlot ? ` · ${fmtSlot(selectedSlot)}` : ""}
            </div>
          </div>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!ready || pending}
            className="rounded-full bg-white text-[#0c1f1c] text-[14px] font-medium px-6 py-3 disabled:opacity-40 hover:bg-[#fbf9f4] transition"
          >
            {pending ? "Holding slot…" : "Pay & confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
