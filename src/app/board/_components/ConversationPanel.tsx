"use client";

import { useEffect, useRef, useState } from "react";
import type { LeadCard } from "@/lib/board/types";

function fmtTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export function ConversationPanel({
  lead,
  pending,
  onSendOutbound,
  onAddInbound,
  onDraftAi,
  hasGeminiKey,
}: {
  lead: LeadCard;
  pending: boolean;
  onSendOutbound: (body: string, aiGenerated: boolean) => Promise<void>;
  onAddInbound: (body: string) => Promise<void>;
  onDraftAi: () => Promise<{ text: string; ok: boolean; note?: string }>;
  hasGeminiKey: boolean;
}) {
  const [draft, setDraft] = useState("");
  const [draftIsAi, setDraftIsAi] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [inbound, setInbound] = useState("");
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lead.messages.length]);

  async function handleDraft() {
    setDrafting(true);
    setDraftError(null);
    try {
      const res = await onDraftAi();
      setDraft(res.text);
      setDraftIsAi(res.ok);
      if (!res.ok && res.note) setDraftError(res.note);
    } finally {
      setDrafting(false);
    }
  }

  async function handleSend() {
    if (!draft.trim()) return;
    const text = draft.trim();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard might be blocked; non-fatal
    }
    const waUrl = `https://wa.me/${lead.phone}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    await onSendOutbound(text, draftIsAi);
    setDraft("");
    setDraftIsAi(false);
  }

  async function handleAddInbound() {
    if (!inbound.trim()) return;
    await onAddInbound(inbound.trim());
    setInbound("");
  }

  return (
    <section className="flex flex-col gap-3">
      <header className="flex items-center justify-between">
        <h3 className="text-[13px] font-semibold uppercase tracking-wide text-[#5b6360]">
          Conversation
        </h3>
        <span className="text-[11px] text-[#9aa19d]">
          wa.me/{lead.phone}
        </span>
      </header>

      <div
        ref={scrollRef}
        className="flex flex-col gap-1.5 max-h-[260px] overflow-y-auto rounded-lg border border-[#e6e7e3] bg-[#f7f8f6] p-3"
      >
        {lead.messages.length === 0 ? (
          <p className="text-[13px] text-[#9aa19d] italic text-center py-6">
            No messages yet. Draft the first WhatsApp message below.
          </p>
        ) : (
          lead.messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[85%] rounded-lg px-3 py-2 text-[13px] leading-snug ${
                m.direction === "outbound"
                  ? "self-end bg-[#dcf8c6] text-[#172321]"
                  : "self-start bg-white text-[#172321] border border-[#e6e7e3]"
              }`}
            >
              <div className="whitespace-pre-wrap">{m.body}</div>
              <div className="mt-1 text-[10px] text-[#7a807d] flex items-center gap-1.5">
                {m.aiGenerated ? <span className="text-[#1d6b62]">ai · </span> : null}
                {fmtTime(m.createdAt)}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[12px] font-medium text-[#3b423f]">Draft outbound message</label>
          <div className="flex items-center gap-2">
            {!hasGeminiKey ? (
              <span className="text-[11px] text-[#a9353f]">Gemini key missing</span>
            ) : null}
            <button
              type="button"
              onClick={handleDraft}
              disabled={drafting || pending}
              className="text-[12px] font-medium px-2.5 py-1 rounded-md bg-[#173f45] text-white hover:bg-[#1d6b62] disabled:opacity-50"
            >
              {drafting ? "Drafting…" : "✨ Draft AI reply"}
            </button>
          </div>
        </div>
        <textarea
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (draftIsAi) setDraftIsAi(false);
          }}
          rows={4}
          placeholder="Type or generate a reply…"
          className="w-full rounded-md border border-[#dde0d9] bg-white px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1d6b62]/40"
        />
        {draftError ? (
          <p className="text-[11px] text-[#a9353f]">{draftError}</p>
        ) : null}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#7a807d]">
            {draftIsAi ? "AI-generated · edit before sending" : ""}
            {copied ? " · copied to clipboard" : ""}
          </span>
          <button
            type="button"
            onClick={handleSend}
            disabled={pending || !draft.trim()}
            className="text-[13px] font-semibold px-3 py-1.5 rounded-md bg-[#1d6b62] text-white hover:bg-[#173f45] disabled:opacity-50"
          >
            Send (open WhatsApp)
          </button>
        </div>
      </div>

      <details className="rounded-lg border border-dashed border-[#dde0d9] bg-white px-3 py-2">
        <summary className="text-[12px] font-medium text-[#3b423f] cursor-pointer select-none">
          Simulate incoming patient message
        </summary>
        <div className="mt-2 space-y-2">
          <textarea
            value={inbound}
            onChange={(e) => setInbound(e.target.value)}
            rows={2}
            placeholder="What did the patient WhatsApp back?"
            className="w-full rounded-md border border-[#dde0d9] bg-[#f7f8f6] px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#a9353f]/30"
          />
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-[#7a807d]">Used to simulate a patient reply during testing.</p>
            <button
              type="button"
              onClick={handleAddInbound}
              disabled={pending || !inbound.trim()}
              className="text-[12px] font-medium px-2.5 py-1 rounded-md border border-[#dde0d9] bg-white hover:bg-[#f0f1ec] disabled:opacity-50"
            >
              Add as inbound
            </button>
          </div>
        </div>
      </details>
    </section>
  );
}
