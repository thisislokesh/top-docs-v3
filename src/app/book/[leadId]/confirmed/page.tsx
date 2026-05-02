import Link from "next/link";
import { notFound } from "next/navigation";
import { getBoard } from "@/lib/board/store";

export const dynamic = "force-dynamic";

export default async function ConfirmedPage({
  params,
}: {
  params: Promise<{ leadId: string }>;
}) {
  const { leadId } = await params;
  const board = await getBoard();
  const lead = board.leads.find((l) => l.id === leadId);
  if (!lead) notFound();

  const a = lead.appointment;
  const when = a?.scheduledFor
    ? new Date(a.scheduledFor).toLocaleString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "numeric",
        minute: "2-digit",
      })
    : "the time you selected";
  const paid = Boolean(lead.payment?.receivedAt);

  return (
    <main className="min-h-screen bg-[#fbf9f4] text-[#0c1f1c]">
      <div className="max-w-[680px] mx-auto px-6 pt-24 pb-20">
        <div className="text-[10.5px] uppercase tracking-[0.18em] text-[#0e4540]">Top Docs</div>
        <h1
          className="font-display text-[44px] leading-[1.1] mt-3"
          style={{ fontStyle: "italic", fontWeight: 400 }}
        >
          {paid ? "You're all set." : "Slot held — finish payment."}
        </h1>
        <p className="mt-4 text-[15px] text-[#3b423f]">
          We&rsquo;ve held your slot with{" "}
          <strong>{a?.doctorName ?? "your specialist"}</strong> for <strong>{when}</strong>.
        </p>
        {!paid ? (
          <p className="mt-3 text-[14px] text-[#5b6e6a]">
            We just opened the Razorpay payment page in a new tab. Once you complete the payment, our concierge will confirm and share your Zoom link on WhatsApp. The slot is held for 30 minutes.
          </p>
        ) : (
          <p className="mt-3 text-[14px] text-[#5b6e6a]">
            {lead.zoom?.link
              ? "Your Zoom link has been shared on WhatsApp."
              : "Your Zoom link will be shared on WhatsApp shortly."}
          </p>
        )}

        <div className="mt-10 rounded-xl border border-[#e5dfd1] bg-white p-5">
          <div className="text-[11px] uppercase tracking-[0.14em] text-[#5b6e6a]">Booking summary</div>
          <ul className="mt-3 space-y-1.5 text-[14px]">
            <li><span className="text-[#5b6e6a]">Patient:</span> {lead.patientName}</li>
            <li><span className="text-[#5b6e6a]">Doctor:</span> {a?.doctorName ?? "—"}</li>
            <li><span className="text-[#5b6e6a]">Time:</span> {when}</li>
            <li><span className="text-[#5b6e6a]">Fee:</span> {a?.fee ?? "—"}</li>
            <li><span className="text-[#5b6e6a]">Status:</span> {paid ? "Paid ✓" : "Awaiting payment"}</li>
          </ul>
        </div>

        <p className="mt-8 text-[12px] text-[#9caea9]">
          Closed the payment tab too soon?{" "}
          <Link href={`/book/${leadId}`} className="underline hover:text-[#0c1f1c]">
            Reopen booking
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
