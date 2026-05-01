"use client";

import type { LaneMeta } from "@/lib/board/lanes";
import type { LeadCard } from "@/lib/board/types";
import { LeadCardTile } from "./LeadCardTile";

export function LaneColumn({
  meta,
  leads,
  selectedLeadId,
  onSelect,
}: {
  meta: LaneMeta;
  leads: LeadCard[];
  selectedLeadId: string | null;
  onSelect: (leadId: string) => void;
}) {
  return (
    <div
      className={`flex flex-col w-[300px] shrink-0 rounded-xl border ${
        meta.terminal ? "bg-[var(--color-bg-warm)]/60 border-[var(--color-line)]" : "bg-[var(--color-bg-warm)] border-[var(--color-line)]"
      } overflow-hidden`}
    >
      <div className="px-3.5 py-3 bg-white border-b border-[var(--color-line)]">
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-2 h-2 rounded-full shrink-0"
            style={{ background: meta.accent }}
          />
          <h3
            className="font-display text-[16px] leading-tight text-[var(--color-ink)]"
            style={{ fontStyle: "italic", fontWeight: 400 }}
          >
            {meta.title}
          </h3>
          <span
            className="ml-auto font-mono-tight tabular-nums text-[11px] px-1.5 py-[1px] rounded-full"
            style={{
              background: leads.length > 0 ? "var(--color-primary-soft)" : "var(--color-line-soft)",
              color: leads.length > 0 ? "var(--color-primary-deep)" : "var(--color-ink-soft)",
            }}
          >
            {leads.length}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-[var(--color-ink-soft)] leading-tight">
          {meta.subtitle}
        </p>
      </div>
      <div className="flex-1 p-2 space-y-2 overflow-y-auto min-h-[200px] max-h-[calc(100vh-260px)]">
        {leads.length === 0 ? (
          <div className="text-[11.5px] text-[#a6a99f] italic px-1.5 py-3 text-center">
            no cards
          </div>
        ) : (
          leads.map((lead) => (
            <LeadCardTile
              key={lead.id}
              lead={lead}
              accent={meta.accent}
              selected={selectedLeadId === lead.id}
              onClick={() => onSelect(lead.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
