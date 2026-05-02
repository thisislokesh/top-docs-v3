"use client";

import type { LeadCard } from "@/lib/board/types";

function relativeTime(iso: string): string {
  const t = new Date(iso).getTime();
  const diff = Date.now() - t;
  const min = Math.round(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const d = Math.round(hr / 24);
  return `${d}d ago`;
}

export function LeadCardTile({
  lead,
  accent,
  selected,
  onClick,
}: {
  lead: LeadCard;
  accent: string;
  selected: boolean;
  onClick: () => void;
}) {
  const last = lead.messages[lead.messages.length - 1];
  const lastInbound = [...lead.messages].reverse().find((m) => m.direction === "inbound");
  const hasUnreplied =
    lastInbound &&
    lead.messages[lead.messages.length - 1]?.direction === "inbound";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`card-lift w-full text-left rounded-lg bg-white px-3 py-2.5 border ${
        selected
          ? "border-[var(--color-primary)] shadow-[0_0_0_3px_rgba(14,69,64,0.12)]"
          : "border-[var(--color-line)]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[14.5px] font-semibold text-[var(--color-ink)] truncate leading-snug">
            {lead.patientName}
          </div>
          <div className="text-[10.5px] text-[var(--color-ink-soft)] uppercase tracking-[0.06em] truncate font-mono-tight mt-0.5">
            {lead.specialty ?? "—"}
            {lead.city ? ` · ${lead.city}` : ""}
          </div>
        </div>
        {hasUnreplied ? (
          <span
            className="mt-1 inline-block w-2 h-2 rounded-full shrink-0"
            style={{ background: "var(--color-accent)" }}
            title="Awaiting reply"
          />
        ) : null}
      </div>

      <p className="mt-2 text-[12.5px] text-[#3b423f] line-clamp-2 leading-snug">
        {last ? last.body : lead.concern}
      </p>

      <div className="mt-2.5 pt-2 border-t border-[var(--color-line-soft)] flex items-center justify-between gap-2 text-[10.5px]">
        <span className="text-[#9aa19d] font-mono-tight tabular-nums">{relativeTime(lead.updatedAt)}</span>
        <div className="flex items-center gap-1">
          {lead.patientInitiated ? (
            <Pill bg="var(--color-warm-soft)" fg="var(--color-amber)">
              patient-led
            </Pill>
          ) : null}
          {lead.shortlistSentAt ? (
            <Pill bg="var(--color-line-soft)" fg="var(--color-ink-soft)">
              link sent
            </Pill>
          ) : null}
          {lead.selectedDoctorId && !lead.payment?.receivedAt ? (
            <Pill bg="var(--color-warm-soft)" fg="var(--color-amber)">
              held
            </Pill>
          ) : null}
          {lead.payment?.receivedAt ? (
            <Pill bg="var(--color-sage-soft)" fg="var(--color-sage)">
              paid
            </Pill>
          ) : null}
          {lead.zoom?.link ? (
            <Pill bg="var(--color-primary-soft)" fg="var(--color-primary-deep)">
              zoom
            </Pill>
          ) : null}
        </div>
      </div>
      <span aria-hidden className="hidden" data-accent={accent} />
    </button>
  );
}

function Pill({ children, bg, fg }: { children: React.ReactNode; bg: string; fg: string }) {
  return (
    <span
      className="inline-flex items-center rounded-full px-1.5 py-[1px] font-medium font-mono-tight uppercase tracking-[0.05em]"
      style={{ background: bg, color: fg }}
    >
      {children}
    </span>
  );
}
