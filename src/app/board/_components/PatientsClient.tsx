"use client";

import { useMemo, useState } from "react";
import { getLaneMeta } from "@/lib/board/lanes";
import type { Doctor, LeadCard } from "@/lib/board/types";

type Filter = "all" | "active" | "served";

function matches(filter: Filter, lead: LeadCard): boolean {
  if (filter === "all") return true;
  if (filter === "served") {
    return lead.lane === "completed" || Boolean(lead.payment?.receivedAt);
  }
  return lead.lane !== "lost" && lead.lane !== "completed";
}

export function PatientsClient({ leads, doctors }: { leads: LeadCard[]; doctors: Doctor[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads
      .filter((l) => matches(filter, l))
      .filter((l) => {
        if (!q) return true;
        return [l.patientName, l.phone, l.city, l.specialty, l.concern]
          .filter(Boolean)
          .some((v) => v!.toLowerCase().includes(q));
      })
      .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
  }, [leads, filter, query]);

  const selected = selectedId ? filtered.find((l) => l.id === selectedId) ?? null : null;

  const stats = useMemo(() => {
    const total = leads.length;
    const served = leads.filter((l) => l.lane === "completed" || l.payment?.receivedAt).length;
    const revenue = leads.reduce((sum, l) => {
      if (!l.payment?.receivedAt) return sum;
      const n = Number((l.payment.amount ?? "").replace(/[^\d.]/g, ""));
      return Number.isFinite(n) ? sum + n : sum;
    }, 0);
    return { total, served, revenue };
  }, [leads]);

  return (
    <>
      <header className="bg-[var(--color-surface)] border-b border-[var(--color-line)]">
        <div className="px-7 py-6 flex items-end gap-4">
          <div>
            <div className="label-mono">Patients</div>
            <h1
              className="font-display text-[34px] leading-[1] text-[var(--color-ink)] mt-1"
              style={{ fontStyle: "italic", fontWeight: 400 }}
            >
              Served Records
            </h1>
            <p className="text-[12.5px] text-[var(--color-ink-soft)] mt-1.5">
              All patients with consultation history, payments, and medical reports.
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, phone, city…"
              className="board-input w-[260px]"
            />
            <FilterChip filter={filter} setFilter={setFilter} value="all" label="All" />
            <FilterChip filter={filter} setFilter={setFilter} value="active" label="Active" />
            <FilterChip filter={filter} setFilter={setFilter} value="served" label="Served" />
          </div>
        </div>
        <div className="px-6 pb-3 flex items-center gap-6 text-[12px] text-[#5b6360]">
          <Stat label="Total patients">{stats.total}</Stat>
          <Stat label="Served">{stats.served}</Stat>
          <Stat label="Revenue collected">₹{stats.revenue.toLocaleString("en-IN")}</Stat>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#dde0d9] bg-white p-10 text-center text-[13px] text-[#5b6360]">
            No patients match the current filter.
          </div>
        ) : (
          <div className="rounded-xl border border-[#e6e7e3] bg-white overflow-hidden">
            <table className="w-full text-[13px]">
              <thead className="bg-[#f7f8f6] text-[11px] uppercase tracking-wide text-[#5b6360]">
                <tr>
                  <th className="text-left px-4 py-2.5">Patient</th>
                  <th className="text-left px-4 py-2.5">Specialty</th>
                  <th className="text-left px-4 py-2.5">Status</th>
                  <th className="text-left px-4 py-2.5">Doctor</th>
                  <th className="text-right px-4 py-2.5">Amount</th>
                  <th className="text-left px-4 py-2.5">Last update</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((l) => {
                  const meta = getLaneMeta(l.lane);
                  return (
                    <tr
                      key={l.id}
                      onClick={() => setSelectedId(l.id)}
                      className="border-t border-[#f0f1ec] hover:bg-[#f7f8f6] cursor-pointer"
                    >
                      <td className="px-4 py-2.5">
                        <div className="font-medium text-[#172321]">{l.patientName}</div>
                        <div className="text-[11px] text-[#7a807d]">{l.phone}{l.city ? ` · ${l.city}` : ""}</div>
                      </td>
                      <td className="px-4 py-2.5">{l.specialty ?? "—"}</td>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[12px]">
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: meta.accent }} />
                          {meta.title}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">{l.appointment?.doctorName ?? <span className="text-[#9aa19d]">—</span>}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        {l.payment?.receivedAt ? l.payment.amount ?? l.appointment?.fee ?? "—" : <span className="text-[#9aa19d]">—</span>}
                      </td>
                      <td className="px-4 py-2.5 text-[12px] text-[#5b6360]">
                        {new Date(l.updatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {selected ? (
        <PatientDrawer key={selected.id} lead={selected} doctors={doctors} onClose={() => setSelectedId(null)} />
      ) : null}
    </>
  );
}

function FilterChip({
  filter,
  setFilter,
  value,
  label,
}: {
  filter: Filter;
  setFilter: (f: Filter) => void;
  value: Filter;
  label: string;
}) {
  const active = filter === value;
  return (
    <button
      type="button"
      onClick={() => setFilter(value)}
      className={`text-[12.5px] px-2.5 py-1.5 rounded-md border transition ${
        active
          ? "bg-[#1d6b62] text-white border-[#1d6b62]"
          : "bg-white text-[#3b423f] border-[#dde0d9] hover:border-[#1d6b62]/50"
      }`}
    >
      {label}
    </button>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="text-[#9aa19d]">{label}:</span>
      <span className="text-[#172321] font-medium">{children}</span>
    </div>
  );
}

function PatientDrawer({
  lead,
  doctors,
  onClose,
}: {
  lead: LeadCard;
  doctors: Doctor[];
  onClose: () => void;
}) {
  const meta = getLaneMeta(lead.lane);
  const matchedDoctor = lead.appointment
    ? doctors.find((d) => d.name === lead.appointment!.doctorName)
    : undefined;
  return (
    <>
      <div className="fixed inset-0 bg-[#172321]/30 backdrop-blur-[1px] z-30" onClick={onClose} />
      <aside className="fixed right-0 top-0 h-screen w-full sm:w-[540px] bg-white border-l border-[#dde0d9] shadow-xl z-40 flex flex-col">
        <header className="border-b border-[#e6e7e3] px-5 py-3.5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ background: meta.accent }} />
              <span className="text-[11px] uppercase tracking-wide text-[#5b6360]">{meta.title}</span>
            </div>
            <h2 className="text-[18px] font-semibold mt-1">{lead.patientName}</h2>
            <p className="text-[12.5px] text-[#5b6360]">
              {lead.phone}
              {lead.email ? ` · ${lead.email}` : ""}
              {lead.city ? ` · ${lead.city}` : ""}
              {lead.specialty ? ` · ${lead.specialty}` : ""}
            </p>
          </div>
          <button onClick={onClose} className="text-[#5b6360] hover:text-[#172321] px-2 py-1 rounded-md hover:bg-[#f0f1ec]">✕</button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <Section title="Concern">
            <p className="text-[13px] text-[#3b423f]">{lead.concern}</p>
            {lead.symptomsSummary ? (
              <p className="text-[13px] text-[#3b423f] mt-2">
                <span className="text-[#7a807d]">Symptoms:</span> {lead.symptomsSummary}
              </p>
            ) : null}
          </Section>

          <Section title="Consultation">
            {lead.appointment ? (
              <div className="text-[13px] text-[#3b423f] space-y-1">
                <p><span className="text-[#7a807d]">Doctor:</span> {lead.appointment.doctorName} ({lead.appointment.specialty})</p>
                <p><span className="text-[#7a807d]">Slot:</span> {new Date(lead.appointment.scheduledFor).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
                <p><span className="text-[#7a807d]">Fee:</span> {lead.appointment.fee}</p>
                <p><span className="text-[#7a807d]">Patient confirmed:</span> {lead.appointment.patientConfirmed ? "yes" : "no"}</p>
                {matchedDoctor ? (
                  <p className="text-[#1d6b62] text-[12px] mt-1">✓ Matched to doctor master ({matchedDoctor.department})</p>
                ) : (
                  <p className="text-[#8a4f1f] text-[12px] mt-1">Doctor not in master repository</p>
                )}
              </div>
            ) : (
              <p className="text-[12.5px] text-[#9aa19d] italic">No consultation booked yet.</p>
            )}
          </Section>

          <Section title="Payment">
            {lead.payment?.receivedAt ? (
              <div className="text-[13px] text-[#3b423f] space-y-1">
                <p><span className="text-[#7a807d]">Amount:</span> {lead.payment.amount ?? "—"}</p>
                <p><span className="text-[#7a807d]">Received at:</span> {new Date(lead.payment.receivedAt).toLocaleString("en-IN")}</p>
                {lead.payment.razorpayLink ? (
                  <p className="break-all"><span className="text-[#7a807d]">Razorpay:</span> {lead.payment.razorpayLink}</p>
                ) : null}
              </div>
            ) : lead.payment?.razorpayLink ? (
              <p className="text-[12.5px] text-[#8a4f1f]">Link sent · awaiting payment</p>
            ) : (
              <p className="text-[12.5px] text-[#9aa19d] italic">No payment activity.</p>
            )}
          </Section>

          <Section title="Medical reports">
            {lead.reportLinks?.length ? (
              <ul className="text-[13px] space-y-1">
                {lead.reportLinks.map((r, i) => (
                  <li key={i} className="break-all">{r}</li>
                ))}
              </ul>
            ) : (
              <p className="text-[12.5px] text-[#9aa19d] italic">No reports captured.</p>
            )}
          </Section>

          <Section title="Conversation history">
            {lead.messages.length === 0 ? (
              <p className="text-[12.5px] text-[#9aa19d] italic">No messages exchanged.</p>
            ) : (
              <div className="flex flex-col gap-1.5 rounded-lg border border-[#e6e7e3] bg-[#f7f8f6] p-3 max-h-[260px] overflow-y-auto">
                {lead.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[85%] rounded-lg px-3 py-2 text-[12.5px] leading-snug ${
                      m.direction === "outbound"
                        ? "self-end bg-[#dcf8c6]"
                        : "self-start bg-white border border-[#e6e7e3]"
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{m.body}</div>
                    <div className="text-[10px] text-[#7a807d] mt-1">
                      {m.aiGenerated ? "ai · " : ""}
                      {new Date(m.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Section>

          <p className="text-[11.5px] text-[#7a807d]">
            Edit this patient&rsquo;s journey from the <span className="font-medium">Dashboard</span> tab.
          </p>
        </div>
      </aside>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[#5b6360] mb-1.5">{title}</h3>
      <div className="rounded-lg border border-[#e6e7e3] bg-white p-3">{children}</div>
    </section>
  );
}
