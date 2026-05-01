import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MailCheck } from "lucide-react";
import { getLeadById, leads } from "@/lib/ops-data";
import { LeadWorkbench } from "./lead-workbench";

export function generateStaticParams() {
  return leads.map((lead) => ({ id: lead.id }));
}

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = getLeadById(id);

  if (!lead) {
    notFound();
  }

  return (
    <main className="px-5 py-6 lg:px-8">
      <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <Link
            href="/ops"
            className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-[#526260] transition hover:text-[#12363c]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to leads
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold text-[#12363c]">
              {lead.patientName}
            </h1>
            <span className="rounded-lg bg-[#fff1d6] px-2.5 py-1 text-sm font-semibold text-[#7b5b18]">
              {lead.urgency} priority
            </span>
            <span className="rounded-lg border border-[#dfe6df] bg-white px-2.5 py-1 text-sm font-semibold text-[#344643]">
              {lead.stage}
            </span>
          </div>
          <p className="mt-2 text-sm text-[#526260]">
            Owner: {lead.owner} | Last contacted: {lead.lastContacted}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-[#d8c37a] bg-[#fff9df] px-3 py-2 text-sm font-semibold text-[#6c4b00]">
          <MailCheck size={16} aria-hidden="true" />
          New lead email alert sent
        </div>
      </div>

      <LeadWorkbench lead={lead} />
    </main>
  );
}
