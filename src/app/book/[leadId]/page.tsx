import Link from "next/link";
import { notFound } from "next/navigation";
import { getBoard, getOrCreateSlots, isSlotFree } from "@/lib/board/store";
import type { Doctor, DoctorSlot, LeadCard } from "@/lib/board/types";
import { BookingClient } from "./BookingClient";

export const dynamic = "force-dynamic";

export default async function BookingPage({
  params,
}: {
  params: Promise<{ leadId: string }>;
}) {
  const { leadId } = await params;
  const board = await getBoard();
  const lead = board.leads.find((l) => l.id === leadId);
  if (!lead) {
    notFound();
  }

  // Already booked & paid → show a status panel instead of the picker.
  if (lead.payment?.receivedAt) {
    return <ConfirmedView lead={lead} />;
  }

  const wanted = (lead.specialty ?? "").trim().toLowerCase();
  const matches = board.doctors.filter(
    (d) => d.department.trim().toLowerCase() === wanted,
  );
  // If specialty doesn't match anyone in the master, show the full list.
  const offered = matches.length > 0 ? matches : board.doctors;

  // Honour the previously stored shortlist if it exists; otherwise show the matched/offered list.
  const orderedIds = lead.shortlistDoctorIds?.length
    ? lead.shortlistDoctorIds
    : offered.slice(0, 3).map((d) => d.id);
  const orderedDoctors = orderedIds
    .map((id) => board.doctors.find((d) => d.id === id))
    .filter(Boolean) as Doctor[];

  // Materialise slots per doctor for the next 14 days.
  const doctorsWithSlots = orderedDoctors.map((d) => ({
    doctor: d,
    slots: getOrCreateSlots(d).filter((s: DoctorSlot) => isSlotFree(s)).slice(0, 12),
  }));

  return (
    <main className="min-h-screen bg-[#fbf9f4] text-[#0c1f1c]">
      <header className="border-b border-[#e5dfd1] bg-white">
        <div className="max-w-[980px] mx-auto px-6 py-5 flex items-baseline gap-3">
          <Link href="/" className="text-[10.5px] uppercase tracking-[0.18em] text-[#0e4540]">
            Top Docs
          </Link>
          <span className="text-[#9caea9]">·</span>
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#5b6e6a]">
            Book consultation
          </span>
        </div>
      </header>

      <div className="max-w-[980px] mx-auto px-6 pt-12 pb-20">
        <h1
          className="font-display text-[44px] sm:text-[52px] leading-[1.05] tracking-tight"
          style={{ fontStyle: "italic", fontWeight: 400 }}
        >
          Hi {lead.patientName.split(" ")[0]}, here&rsquo;s your shortlist.
        </h1>
        <p className="mt-3 text-[15px] text-[#3b423f] max-w-[640px]">
          We&rsquo;ve matched you with senior specialists for{" "}
          <span className="text-[#0e4540] font-medium">
            {lead.specialty ?? "your concern"}
          </span>
          . Pick a doctor and a time that works for you, then complete payment to lock the slot.
        </p>

        {doctorsWithSlots.length === 0 ? (
          <div className="mt-12 rounded-xl border border-dashed border-[#e5dfd1] bg-white p-10 text-center text-[14px] text-[#5b6e6a]">
            We&rsquo;re still onboarding a specialist for your concern. Our concierge will reach out on WhatsApp shortly.
          </div>
        ) : (
          <BookingClient leadId={leadId} doctors={doctorsWithSlots} />
        )}

        <p className="mt-12 text-[11.5px] text-[#9caea9]">
          Trouble with the page? WhatsApp us back on the same number you contacted us from.
        </p>
      </div>
    </main>
  );
}

function ConfirmedView({ lead }: { lead: LeadCard }) {
  const a = lead.appointment;
  const when = a?.scheduledFor
    ? new Date(a.scheduledFor).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "the scheduled time";
  return (
    <main className="min-h-screen bg-[#fbf9f4] text-[#0c1f1c]">
      <div className="max-w-[680px] mx-auto px-6 pt-24 pb-20">
        <div className="text-[10.5px] uppercase tracking-[0.18em] text-[#0e4540]">
          Top Docs
        </div>
        <h1
          className="font-display text-[40px] leading-[1.1] mt-3"
          style={{ fontStyle: "italic", fontWeight: 400 }}
        >
          You&rsquo;re booked.
        </h1>
        <p className="mt-3 text-[15px] text-[#3b423f]">
          Your consultation with <strong>{a?.doctorName ?? "your specialist"}</strong> is confirmed for <strong>{when}</strong>.
        </p>
        <p className="mt-3 text-[14px] text-[#5b6e6a]">
          {lead.zoom?.link
            ? "Your Zoom link has been shared on WhatsApp."
            : "We'll share your Zoom link on WhatsApp shortly."}
        </p>
      </div>
    </main>
  );
}
