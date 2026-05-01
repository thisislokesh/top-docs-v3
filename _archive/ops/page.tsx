import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Clock3,
  CreditCard,
  MailCheck,
  PhoneCall,
  Search,
  Video,
} from "lucide-react";
import { leads, leadStages, notificationRecipients } from "@/lib/ops-data";

const metrics = [
  { label: "Open leads", value: "20", icon: PhoneCall },
  { label: "New today", value: "3", icon: BellRing },
  { label: "Payment pending", value: "2", icon: CreditCard },
  { label: "Booked today", value: "5", icon: Video },
];

export default function OpsPage() {
  return (
    <main className="px-5 py-6 lg:px-8">
      <section className="mb-6 border border-[#dfe6df] bg-white p-4">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#fff1d6] text-[#8f2f38]">
              <MailCheck size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#12363c]">
                New lead notifications
              </h2>
              <p className="mt-1 max-w-3xl text-sm leading-6 text-[#526260]">
                When a patient submits the website form, the lead is created,
                marked as New request, and an email alert goes to the founding
                and ops group. WhatsApp team alerts can come later.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {notificationRecipients.map((recipient) => (
              <span
                key={recipient}
                className="rounded-lg border border-[#d8c37a] bg-[#fff9df] px-2.5 py-1 text-xs font-semibold text-[#6c4b00]"
              >
                {recipient}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mb-6 grid gap-4 md:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="border border-[#dfe6df] bg-white p-5"
          >
            <metric.icon className="mb-4 text-[#1d6b62]" size={22} />
            <p className="text-3xl font-semibold text-[#12363c]">
              {metric.value}
            </p>
            <p className="mt-1 text-sm font-medium text-[#526260]">
              {metric.label}
            </p>
          </div>
        ))}
      </section>

      <section className="mb-6 border border-[#dfe6df] bg-white p-5">
        <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#8f2f38]">
              Pipeline
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-[#12363c]">
              Every patient request has one stage and one next action.
            </h2>
          </div>
          <div className="grid gap-2 sm:grid-cols-[220px_160px_160px]">
            <label className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7a8d89]"
                size={16}
                aria-hidden="true"
              />
              <input
                className="h-10 w-full rounded-lg border border-[#cbd8d5] bg-white pl-9 pr-3 text-sm outline-none focus:border-[#1d6b62]"
                placeholder="Search leads"
              />
            </label>
            <select className="h-10 rounded-lg border border-[#cbd8d5] bg-white px-3 text-sm font-medium text-[#344643] outline-none focus:border-[#1d6b62]">
              <option>All stages</option>
              <option>New request</option>
              <option>Triage</option>
              <option>Payment pending</option>
            </select>
            <select className="h-10 rounded-lg border border-[#cbd8d5] bg-white px-3 text-sm font-medium text-[#344643] outline-none focus:border-[#1d6b62]">
              <option>All owners</option>
              <option>Unassigned</option>
              <option>Concierge</option>
              <option>Founder review</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 lg:grid-cols-5">
          {leadStages.map((stage) => (
            <article
              key={stage.name}
              className="border border-[#dfe6df] bg-[#f7f8f6] p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-[#12363c]">{stage.name}</h3>
                <span className="rounded-lg bg-white px-2 py-1 text-sm font-semibold text-[#8f2f38]">
                  {stage.count}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#526260]">
                {stage.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="border border-[#dfe6df] bg-white">
        <div className="border-b border-[#dfe6df] px-5 py-4">
          <h2 className="text-xl font-semibold text-[#12363c]">Lead Inbox</h2>
          <p className="mt-1 text-sm text-[#526260]">
            New submissions stay pinned near the top until an owner opens them.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#dfe6df] bg-[#f7f8f6] text-[#526260]">
                <th className="px-5 py-3 font-semibold">Patient</th>
                <th className="px-4 py-3 font-semibold">Specialty</th>
                <th className="px-4 py-3 font-semibold">Stage</th>
                <th className="px-4 py-3 font-semibold">Priority</th>
                <th className="px-4 py-3 font-semibold">Owner</th>
                <th className="px-4 py-3 font-semibold">Last contacted</th>
                <th className="px-4 py-3 font-semibold">Next action</th>
                <th className="px-5 py-3 font-semibold">Open</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr
                  key={lead.id}
                  className="border-b border-[#edf1ed] align-top hover:bg-[#fbfcfb]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#12363c]">
                        {lead.patientName}
                      </span>
                      {lead.unread ? (
                        <span className="rounded-lg bg-[#a9353f] px-2 py-0.5 text-xs font-semibold text-white">
                          New
                        </span>
                      ) : null}
                      {lead.emailNotified ? (
                        <MailCheck
                          className="text-[#1d6b62]"
                          size={15}
                          aria-label="Email notified"
                        />
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-[#526260]">{lead.phone}</p>
                    <p className="mt-1 text-xs text-[#7a8d89]">
                      {lead.createdAt}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-[#344643]">
                    {lead.specialty}
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-lg border border-[#dfe6df] bg-[#f7f8f6] px-2.5 py-1 text-xs font-semibold text-[#344643]">
                      {lead.stage}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-lg bg-[#fff1d6] px-2.5 py-1 text-xs font-semibold text-[#7b5b18]">
                      {lead.urgency}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-[#526260]">{lead.owner}</td>
                  <td className="px-4 py-4 text-[#526260]">
                    {lead.lastContacted}
                  </td>
                  <td className="max-w-[260px] px-4 py-4 text-[#344643]">
                    <div className="flex gap-2">
                      <Clock3
                        className="mt-0.5 shrink-0 text-[#8f2f38]"
                        size={15}
                        aria-hidden="true"
                      />
                      {lead.nextAction}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/ops/leads/${lead.id}`}
                      className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#12363c] px-3 text-xs font-semibold text-white transition hover:bg-[#0d2c31]"
                    >
                      Open
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
