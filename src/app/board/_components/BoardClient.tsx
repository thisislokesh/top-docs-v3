"use client";

import { useCallback, useMemo, useRef, useState, useTransition } from "react";
import { LANES } from "@/lib/board/lanes";
import type { AdvancePayload, Board, LaneId, LeadSource } from "@/lib/board/types";
import {
  addInboundMessage,
  advanceLane,
  attachPaymentLink,
  attachPrescription,
  attachZoomLink,
  createLead,
  draftAiReply,
  markCompleted,
  markLost,
  markPaymentReceived,
  resetBoard,
  sendOutboundMessage,
  setAppointmentConfirmed,
} from "../actions";
import { LaneColumn } from "./LaneColumn";
import { LeadDrawer } from "./LeadDrawer";
import { NewLeadDialog } from "./NewLeadDialog";

export function BoardClient({ initial, hasGeminiKey }: { initial: Board; hasGeminiKey: boolean }) {
  const [board, setBoard] = useState<Board>(initial);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByLane = useCallback((dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: "smooth" });
  }, []);

  const scrollToLane = useCallback((laneId: LaneId) => {
    const el = scrollRef.current;
    if (!el) return;
    const target = el.querySelector(`[data-lane-id="${laneId}"]`) as HTMLElement | null;
    if (!target) return;
    el.scrollTo({ left: target.offsetLeft - 16, behavior: "smooth" });
  }, []);

  const selected = useMemo(
    () => (selectedLeadId ? board.leads.find((l) => l.id === selectedLeadId) ?? null : null),
    [board, selectedLeadId],
  );

  function flash(message: string) {
    setToast(message);
    setTimeout(() => setToast((cur) => (cur === message ? null : cur)), 2200);
  }

  function run<T>(fn: () => Promise<T>, onResult?: (res: T) => void) {
    startTransition(async () => {
      setError(null);
      try {
        const res = await fn();
        if (onResult) onResult(res);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    });
  }

  function applyBoard(b: Board | undefined) {
    if (b) setBoard(b);
  }

  // ---- handlers ----
  const handleCreate = (input: {
    patientName: string;
    phone: string;
    email?: string;
    city?: string;
    specialty?: string;
    concern: string;
    source: LeadSource;
    initialInboundMessage?: string;
  }) =>
    new Promise<void>((resolve) => {
      run(
        () => createLead(input),
        (b) => {
          applyBoard(b);
          setShowNew(false);
          flash("Lead created");
          resolve();
        },
      );
    });

  const handleSendOutbound = (leadId: string) => async (body: string, aiGenerated: boolean) => {
    await new Promise<void>((resolve) => {
      run(
        () => sendOutboundMessage(leadId, body, { aiGenerated }),
        (b) => {
          applyBoard(b);
          flash("Sent — copied to clipboard");
          resolve();
        },
      );
    });
  };

  const handleAddInbound = (leadId: string) => async (body: string) => {
    await new Promise<void>((resolve) => {
      run(
        () => addInboundMessage(leadId, body),
        (b) => {
          applyBoard(b);
          flash("Inbound message added");
          resolve();
        },
      );
    });
  };

  const handleDraftAi = (leadId: string) => async () => {
    return draftAiReply(leadId);
  };

  const handleAdvance = (leadId: string) => async (toLane: LaneId, payload?: AdvancePayload) => {
    await new Promise<void>((resolve) => {
      run(
        () => advanceLane(leadId, toLane, payload),
        (res) => {
          if (res.error) {
            setError(res.error);
          } else if (res.board) {
            applyBoard(res.board);
            flash(`Moved to: ${toLane.replace(/_/g, " ")}`);
          }
          resolve();
        },
      );
    });
  };

  const handleAttachPayment = (leadId: string) => async (link: string, amount: string) => {
    await new Promise<void>((resolve) => {
      run(
        () => attachPaymentLink(leadId, link, amount),
        (b) => {
          applyBoard(b);
          flash("Payment link saved");
          resolve();
        },
      );
    });
  };

  const handleMarkPaid = (leadId: string) => async () => {
    await new Promise<void>((resolve) => {
      run(
        () => markPaymentReceived(leadId),
        (b) => {
          applyBoard(b);
          flash("Payment marked received");
          resolve();
        },
      );
    });
  };

  const handleAttachPrescription = (leadId: string) => async (link: string, notes: string) => {
    await new Promise<void>((resolve) => {
      run(
        () => attachPrescription(leadId, link, notes),
        (b) => {
          applyBoard(b);
          flash("Prescription marked sent");
          resolve();
        },
      );
    });
  };

  const handleAttachZoom = (leadId: string) => async (link: string) => {
    await new Promise<void>((resolve) => {
      run(
        () => attachZoomLink(leadId, link),
        (b) => {
          applyBoard(b);
          flash("Zoom link saved");
          resolve();
        },
      );
    });
  };

  const handleConfirmAppt = (leadId: string) => async (confirmed: boolean) => {
    await new Promise<void>((resolve) => {
      run(
        () => setAppointmentConfirmed(leadId, confirmed),
        (b) => {
          applyBoard(b);
          flash(confirmed ? "Appointment confirmed" : "Appointment unconfirmed");
          resolve();
        },
      );
    });
  };

  const handleMarkLost = (leadId: string) => async (reason: string) => {
    await new Promise<void>((resolve) => {
      run(
        () => markLost(leadId, reason),
        (b) => {
          applyBoard(b);
          flash("Marked Lost");
          resolve();
        },
      );
    });
  };

  const handleMarkCompleted = (leadId: string) => async () => {
    await new Promise<void>((resolve) => {
      run(
        () => markCompleted(leadId),
        (b) => {
          applyBoard(b);
          flash("Marked Completed");
          resolve();
        },
      );
    });
  };

  const handleReset = () => {
    if (!window.confirm("Reset the board to seed data? All current leads will be wiped.")) return;
    run(
      () => resetBoard(),
      (b) => {
        applyBoard(b);
        setSelectedLeadId(null);
        flash("Board reset to seed");
      },
    );
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <header className="bg-[var(--color-surface)] border-b border-[var(--color-line)]">
        <div className="px-7 pt-6 pb-4 flex items-end gap-4">
          <div>
            <div className="label-mono">Dashboard</div>
            <h1
              className="font-display text-[34px] leading-[1] text-[var(--color-ink)] mt-1"
              style={{ fontStyle: "italic", fontWeight: 400 }}
            >
              Operations Board
            </h1>
            <p className="text-[12.5px] text-[var(--color-ink-soft)] mt-1.5">
              Every patient, from first inquiry to post-consult prescription.
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {!hasGeminiKey ? (
              <span className="text-[11px] text-[var(--color-accent)] bg-[var(--color-accent-soft)] rounded-full px-2 py-0.5">
                GEMINI_API_KEY missing — restart after adding to .env.local
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => setShowNew(true)}
              className="text-[13px] font-medium px-3.5 py-2 rounded-md bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-deep)] transition"
            >
              + New lead
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="text-[12.5px] font-medium px-3 py-2 rounded-md border border-[var(--color-line)] bg-white hover:bg-[var(--color-line-soft)] transition"
              title="Reset board to seed data"
            >
              Reset
            </button>
          </div>
        </div>
        <LaneScroller
          counts={Object.fromEntries(LANES.map((l) => [l.id, board.leads.filter((x) => x.lane === l.id).length]))}
          onJump={scrollToLane}
          onPrev={() => scrollByLane(-1)}
          onNext={() => scrollByLane(1)}
        />
      </header>

      {error ? (
        <div className="bg-[#fce6e8] border-b border-[#f0b6bc] text-[#7a1b24] text-[13px] px-5 py-2 flex items-center gap-3">
          <span>⚠ {error}</span>
          <button className="ml-auto text-[12px] underline" onClick={() => setError(null)}>dismiss</button>
        </div>
      ) : null}

      <main ref={scrollRef} className="flex-1 overflow-x-auto board-scroll">
        <div className="flex gap-3 px-5 py-5 min-w-max">
          {LANES.map((lane) => (
            <div key={lane.id} data-lane-id={lane.id}>
              <LaneColumn
                meta={lane}
                leads={board.leads.filter((l) => l.lane === lane.id)}
                selectedLeadId={selectedLeadId}
                onSelect={setSelectedLeadId}
              />
            </div>
          ))}
        </div>
      </main>

      {selected ? (
        <LeadDrawer
          key={selected.id}
          lead={selected}
          doctors={board.doctors}
          pending={pending}
          hasGeminiKey={hasGeminiKey}
          onClose={() => setSelectedLeadId(null)}
          onSendOutbound={handleSendOutbound(selected.id)}
          onAddInbound={handleAddInbound(selected.id)}
          onDraftAi={handleDraftAi(selected.id)}
          onAdvance={handleAdvance(selected.id)}
          onAttachPayment={handleAttachPayment(selected.id)}
          onMarkPaid={handleMarkPaid(selected.id)}
          onAttachZoom={handleAttachZoom(selected.id)}
          onAttachPrescription={handleAttachPrescription(selected.id)}
          onConfirmAppointment={handleConfirmAppt(selected.id)}
          onMarkLost={handleMarkLost(selected.id)}
          onMarkCompleted={handleMarkCompleted(selected.id)}
        />
      ) : null}

      {showNew ? (
        <NewLeadDialog pending={pending} onClose={() => setShowNew(false)} onCreate={handleCreate} />
      ) : null}

      {toast ? (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] bg-[var(--color-ink)] text-white text-[13px] px-3.5 py-2 rounded-md shadow-lg">
          {toast}
        </div>
      ) : null}
    </div>
  );
}

function LaneScroller({
  counts,
  onJump,
  onPrev,
  onNext,
}: {
  counts: Record<string, number>;
  onJump: (id: LaneId) => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="px-7 pb-3 flex items-center gap-2 border-t border-[var(--color-line-soft)] pt-3">
      <button
        type="button"
        onClick={onPrev}
        aria-label="Scroll lanes left"
        className="w-8 h-8 grid place-items-center rounded-full border border-[var(--color-line)] bg-white hover:bg-[var(--color-line-soft)] text-[var(--color-ink)] transition"
      >
        ←
      </button>
      <div className="flex-1 flex items-center gap-1.5 overflow-x-auto board-scroll py-1 -my-1">
        {LANES.map((l) => {
          const n = counts[l.id] ?? 0;
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => onJump(l.id)}
              className="lane-chip group inline-flex items-center gap-1.5 shrink-0 rounded-full border border-[var(--color-line)] bg-white hover:bg-[var(--color-bg-warm)] hover:border-[var(--color-ink-soft)] px-2.5 py-1 transition"
              style={{ color: "var(--color-ink-soft)" }}
              title={l.title}
            >
              <span
                className="inline-block w-1.5 h-1.5 rounded-full"
                style={{ background: l.accent }}
              />
              <span className="group-hover:text-[var(--color-ink)] transition">{l.title}</span>
              <span
                className="ml-0.5 font-mono-tight tabular-nums px-1.5 py-[1px] rounded-full text-[10px]"
                style={{
                  background: n > 0 ? "var(--color-primary-soft)" : "var(--color-line-soft)",
                  color: n > 0 ? "var(--color-primary-deep)" : "var(--color-ink-soft)",
                }}
              >
                {n}
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={onNext}
        aria-label="Scroll lanes right"
        className="w-8 h-8 grid place-items-center rounded-full border border-[var(--color-line)] bg-white hover:bg-[var(--color-line-soft)] text-[var(--color-ink)] transition"
      >
        →
      </button>
    </div>
  );
}
