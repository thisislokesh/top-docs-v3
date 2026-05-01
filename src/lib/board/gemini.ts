import { buildPrompt } from "./prompts";
import type { LeadCard } from "./types";

const MODEL = "gemini-2.5-flash";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const TIMEOUT_MS = 15_000;

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
};

export async function draftReply(lead: LeadCard): Promise<{ text: string; ok: boolean; note?: string }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      text: `[Gemini key not configured] Hi ${lead.patientName.split(" ")[0]}, this is Top Docs. Could you share a bit more about what's been going on? — Top Docs Concierge`,
      note: "GEMINI_API_KEY is missing. Add it to .env.local and restart the dev server.",
    };
  }

  const { system, user } = buildPrompt(lead);
  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig: {
      temperature: 0.7,
      topP: 0.95,
      maxOutputTokens: 600,
    },
  };

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const json = (await res.json()) as GeminiResponse;
    if (!res.ok) {
      return {
        ok: false,
        text: `[Gemini error] ${json.error?.message ?? `HTTP ${res.status}`}`,
        note: json.error?.message,
      };
    }
    if (json.promptFeedback?.blockReason) {
      return {
        ok: false,
        text: `[Gemini blocked: ${json.promptFeedback.blockReason}]`,
        note: json.promptFeedback.blockReason,
      };
    }
    const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
    if (!text) {
      return { ok: false, text: "[Gemini returned no text]", note: "empty response" };
    }
    return { ok: true, text };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, text: `[Gemini request failed: ${msg}]`, note: msg };
  } finally {
    clearTimeout(timer);
  }
}
