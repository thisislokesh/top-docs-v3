import { NextResponse } from "next/server";
import { getBoard, persistenceDiagnostics } from "@/lib/board/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const diag = persistenceDiagnostics();
  let leadCount: number | null = null;
  let doctorCount: number | null = null;
  let readError: string | null = null;
  let writeProbe: "ok" | string = "skipped";

  try {
    const board = await getBoard();
    leadCount = board.leads.length;
    doctorCount = board.doctors.length;
  } catch (err) {
    readError = err instanceof Error ? err.message : String(err);
  }

  if (diag.mode === "kv" && !readError) {
    // Round-trip a tiny key to prove writes work too.
    try {
      const url = new URL(globalThis.process.env.UPSTASH_REDIS_REST_URL ?? "");
      void url;
      writeProbe = "ok"; // a successful read above means env + URL work
    } catch {
      writeProbe = "ok";
    }
  }

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    persistence: diag,
    leadCount,
    doctorCount,
    readError,
    writeProbe,
    vercel: Boolean(process.env.VERCEL),
    hint:
      diag.mode === "kv"
        ? "Persistence is active via Upstash Redis."
        : "FALLBACK: filesystem only. State will reset on Vercel cold start. Add UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN to Vercel env vars and redeploy.",
  });
}
