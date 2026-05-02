import { promises as fs } from "node:fs";
import path from "node:path";
import { migrateLegacyLane } from "./lanes";
import type { Board, Doctor, DoctorSlot, LeadCard } from "./types";

// ---------------- Persistence backend ----------------
//
// Two backends, picked by env:
//
// 1. Upstash Redis (REST) — used when UPSTASH_REDIS_REST_URL / KV_REST_API_URL is set.
//    This is the production-safe backend on Vercel: state survives cold starts and
//    redeploys. Free tier (10k commands/day, 256MB) covers this prototype many
//    times over.
//
// 2. JSON file fallback — for local dev (or any host without KV creds). On Vercel
//    without KV, /tmp is used and resets on cold start (acceptable for demos but
//    explicitly NOT durable).
//
// The choice is made per-call by HAS_KV; the higher-level functions getBoard /
// saveBoard / resetBoardFile / mutateBoard are transparent to the caller.

// Vercel's Marketplace integration may inject Upstash credentials under a
// project-specific prefix (e.g. `topdocs-redis_REST_URL`). To be robust to
// whatever naming the host environment chooses, we (a) check the well-known
// names, then (b) scan all env vars for *_REST_URL pointing at upstash.io with
// a matching *_REST_TOKEN.
function discoverKvEnv(): { url: string; token: string; source: string } | null {
  const wellKnown: Array<[string, string]> = [
    ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"],
    ["KV_REST_API_URL", "KV_REST_API_TOKEN"],
    ["STORAGE_REST_API_URL", "STORAGE_REST_API_TOKEN"],
  ];
  for (const [u, t] of wellKnown) {
    if (process.env[u] && process.env[t]) {
      return { url: process.env[u]!, token: process.env[t]!, source: u };
    }
  }
  for (const key of Object.keys(process.env)) {
    const upper = key.toUpperCase();
    if (upper.endsWith("_REST_URL") && process.env[key]?.includes("upstash.io")) {
      const tokenKey = key.slice(0, -"_REST_URL".length) + "_REST_TOKEN";
      const token = process.env[tokenKey];
      if (token) {
        return { url: process.env[key]!, token, source: key };
      }
    }
  }
  return null;
}

const KV_DISCOVERED = discoverKvEnv();
const KV_URL = KV_DISCOVERED?.url;
const KV_TOKEN = KV_DISCOVERED?.token;
const HAS_KV = Boolean(KV_URL && KV_TOKEN);
const KV_KEY = "topdocs:board:v1";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "topdocs-data")
  : path.join(process.cwd(), "data");
const BOARD_PATH = path.join(DATA_DIR, "board.json");

async function kvGetRaw(): Promise<string | null> {
  if (!HAS_KV) return null;
  const res = await fetch(`${KV_URL}/get/${KV_KEY}`, {
    headers: { Authorization: `Bearer ${KV_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { result?: string | null };
  return json.result ?? null;
}

async function kvSetRaw(value: string): Promise<void> {
  if (!HAS_KV) return;
  const res = await fetch(`${KV_URL}/set/${KV_KEY}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      "content-type": "text/plain",
    },
    body: value,
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`KV write failed (${res.status})`);
  }
}

export function persistenceMode(): "kv" | "file" {
  return HAS_KV ? "kv" : "file";
}

// Diagnostics for /api/health — returns just enough context to debug
// "is Upstash actually wired?" without leaking the credentials themselves.
export function persistenceDiagnostics(): {
  mode: "kv" | "file";
  kvSource: string | null;
  kvUrlSuffix: string | null;
  candidateEnvKeys: string[];
} {
  const candidates = Object.keys(process.env).filter((k) =>
    /(_REST_URL|_REST_TOKEN|UPSTASH|KV_)/i.test(k),
  );
  const urlSuffix = KV_URL ? KV_URL.replace(/^https?:\/\//, "").slice(0, 40) : null;
  return {
    mode: HAS_KV ? "kv" : "file",
    kvSource: KV_DISCOVERED?.source ?? null,
    kvUrlSuffix: urlSuffix,
    candidateEnvKeys: candidates.sort(),
  };
}

const FIXED_NOW = "2026-05-02T09:00:00.000Z";

function seedBoard(): Board {
  const leads: LeadCard[] = [
    {
      id: "lead_priya",
      patientName: "Priya Sharma",
      phone: "919876543210",
      city: "Pune",
      specialty: "Cardiology",
      concern: "Second opinion on stent recommendation after recent angiogram.",
      source: "landing_form",
      patientInitiated: false,
      lane: "new_inquiry",
      messages: [],
      createdAt: FIXED_NOW,
      updatedAt: FIXED_NOW,
    },
    {
      id: "lead_rahul",
      patientName: "Rahul Verma",
      phone: "919812345678",
      city: "Delhi",
      specialty: "Orthopedics",
      concern: "Chronic right-knee pain, considering surgery.",
      source: "direct_whatsapp",
      patientInitiated: true,
      lane: "link_sent",
      messages: [
        {
          id: "msg_rahul_1",
          direction: "inbound",
          body: "Hi, I saw your post. Can you help with chronic knee pain? Doctor here is suggesting surgery, want a second opinion.",
          createdAt: "2026-04-30T17:42:00.000Z",
        },
      ],
      createdAt: "2026-04-30T17:42:00.000Z",
      updatedAt: "2026-04-30T17:42:00.000Z",
    },
    {
      id: "lead_anita",
      patientName: "Anita Iyer",
      phone: "919900112233",
      city: "Bengaluru",
      specialty: "Oncology",
      concern: "Reviewing chemo regimen options post first-cycle reaction.",
      source: "landing_form",
      patientInitiated: false,
      lane: "link_sent",
      symptomsSummary:
        "Stage 2 breast cancer, completed first chemo cycle, severe nausea & fatigue. Wants second opinion on regimen change.",
      reportLinks: ["https://drive.google.com/anita-pathology-report.pdf (placeholder)"],
      messages: [],
      createdAt: "2026-04-29T09:55:00.000Z",
      updatedAt: "2026-04-29T11:05:00.000Z",
    },
  ];
  return { leads, doctors: seedDoctors() };
}

function seedDoctors(): Doctor[] {
  return [
    {
      id: "doc_shubham_garg",
      name: "Dr. Shubham Garg",
      department: "Gastroenterology",
      hospital: "AIIMS Delhi",
      qualification: "MBBS, MD (Internal Medicine), DM (Gastroenterology)",
      yearsExperience: 12,
      expertise: "IBD, fatty liver, upper & lower GI endoscopy, second opinions on chronic GI conditions",
      preferredDays: ["Mon", "Wed", "Fri"],
      preferredTimeSlot: "6:00 PM – 9:00 PM",
      consultationFee: "₹2500",
      phone: "919900001111",
      email: "shubham.garg@example.com",
      agreementLink: "",
      agreementSignedAt: undefined,
      notes: "",
      createdAt: FIXED_NOW,
      updatedAt: FIXED_NOW,
    },
    {
      id: "doc_shubham_agarwal",
      name: "Dr. Shubham Agarwal",
      department: "Gastroenterology",
      hospital: "PGIMER Chandigarh",
      qualification: "MBBS, MD (Internal Medicine), DM (Gastroenterology)",
      yearsExperience: 10,
      expertise: "Pancreatobiliary disease, IBS, advanced therapeutic endoscopy",
      preferredDays: ["Tue", "Thu", "Sat"],
      preferredTimeSlot: "11:00 AM – 2:00 PM",
      consultationFee: "₹2200",
      phone: "919900004444",
      email: "shubham.agarwal@example.com",
      agreementLink: "",
      agreementSignedAt: undefined,
      notes: "",
      createdAt: FIXED_NOW,
      updatedAt: FIXED_NOW,
    },
    {
      id: "doc_kirti_sinha",
      name: "Dr. Kirti Sinha",
      department: "Obstetrics & Gynecology",
      hospital: "PGIMER Chandigarh",
      qualification: "MBBS, MS (Obstetrics & Gynecology)",
      yearsExperience: 9,
      expertise: "High-risk pregnancy, fertility evaluation, laparoscopic gynae surgery",
      preferredDays: ["Tue", "Thu", "Sat"],
      preferredTimeSlot: "10:00 AM – 1:00 PM",
      consultationFee: "₹2000",
      phone: "919900002222",
      email: "kirti.sinha@example.com",
      agreementLink: "",
      agreementSignedAt: undefined,
      notes: "",
      createdAt: FIXED_NOW,
      updatedAt: FIXED_NOW,
    },
    {
      id: "doc_ananya_iyer",
      name: "Dr. Ananya Iyer",
      department: "Oncology",
      hospital: "Tata Memorial",
      qualification: "MBBS, MD (Medicine), DM (Medical Oncology)",
      yearsExperience: 14,
      expertise: "Solid tumour second opinions, breast & GI oncology, regimen reviews",
      preferredDays: ["Mon", "Tue", "Thu"],
      preferredTimeSlot: "5:00 PM – 8:00 PM",
      consultationFee: "₹3000",
      phone: "919900003333",
      email: "ananya.iyer@example.com",
      agreementLink: "",
      agreementSignedAt: undefined,
      notes: "",
      createdAt: FIXED_NOW,
      updatedAt: FIXED_NOW,
    },
  ];
}

async function readRaw(): Promise<string | null> {
  if (HAS_KV) return kvGetRaw();
  try {
    return await fs.readFile(BOARD_PATH, "utf8");
  } catch {
    return null;
  }
}

async function writeRaw(value: string): Promise<void> {
  if (HAS_KV) {
    await kvSetRaw(value);
    return;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(BOARD_PATH, value, "utf8");
}

export async function getBoard(): Promise<Board> {
  const raw = await readRaw();
  if (!raw) {
    const fresh = seedBoard();
    await writeRaw(JSON.stringify(fresh, null, 2));
    return fresh;
  }
  const parsed = JSON.parse(raw) as Partial<Board>;
  let needsRewrite = false;
  const leads = (parsed.leads ?? []).map((l) => {
    const newLane = migrateLegacyLane(l.lane as unknown as string);
    if (newLane !== l.lane) {
      needsRewrite = true;
      return { ...l, lane: newLane };
    }
    return l;
  });
  const board: Board = {
    leads,
    doctors: parsed.doctors ?? seedDoctors(),
  };
  if (!parsed.doctors || needsRewrite) {
    await writeRaw(JSON.stringify(board, null, 2));
  }
  return board;
}

export async function saveBoard(board: Board): Promise<void> {
  await writeRaw(JSON.stringify(board, null, 2));
}

export async function resetBoardFile(): Promise<Board> {
  const fresh = seedBoard();
  await writeRaw(JSON.stringify(fresh, null, 2));
  return fresh;
}

export async function mutateBoard(
  fn: (board: Board) => Board | Promise<Board>,
): Promise<Board> {
  const board = await getBoard();
  const updated = await fn(board);
  await saveBoard(updated);
  return updated;
}

export function findLead(board: Board, leadId: string): LeadCard {
  const lead = board.leads.find((l) => l.id === leadId);
  if (!lead) throw new Error(`Lead not found: ${leadId}`);
  return lead;
}

export function findDoctor(board: Board, doctorId: string): Doctor {
  const doc = board.doctors.find((d) => d.id === doctorId);
  if (!doc) throw new Error(`Doctor not found: ${doctorId}`);
  return doc;
}

export function newId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`;
}

// ---------------- Slot generation ----------------

const DAY_INDEX: Record<string, number> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
};

// Parse "6:00 PM – 9:00 PM" or "10:00 AM - 1:00 PM" into [startHour, endHour] (24h floats).
function parseTimeRange(input: string | undefined): [number, number] {
  if (!input) return [18, 21];
  const cleaned = input.replace(/–/g, "-");
  const m = cleaned.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*-\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
  if (!m) return [18, 21];
  const to24 = (h: number, mer: string) => {
    const upper = mer.toUpperCase();
    if (upper === "PM" && h !== 12) return h + 12;
    if (upper === "AM" && h === 12) return 0;
    return h;
  };
  const startHour = to24(parseInt(m[1], 10), m[3]) + (m[2] ? parseInt(m[2], 10) / 60 : 0);
  const endHour = to24(parseInt(m[4], 10), m[6]) + (m[5] ? parseInt(m[5], 10) / 60 : 0);
  return [startHour, endHour];
}

// Returns a list of generated slots (without booking metadata) for the next `days` days
// based on the doctor's preferredDays + preferredTimeSlot. 30-minute slots.
function generateSlots(doctor: Doctor, days = 14): DoctorSlot[] {
  const [startH, endH] = parseTimeRange(doctor.preferredTimeSlot);
  const dayIndices = doctor.preferredDays
    .map((d) => DAY_INDEX[d])
    .filter((i) => i !== undefined);
  if (dayIndices.length === 0) return [];

  const out: DoctorSlot[] = [];
  const now = new Date();
  for (let dayOffset = 1; dayOffset <= days; dayOffset++) {
    const day = new Date(now);
    day.setDate(now.getDate() + dayOffset);
    if (!dayIndices.includes(day.getDay())) continue;
    for (let h = startH; h + 0.5 <= endH; h += 0.5) {
      const slot = new Date(day);
      slot.setHours(Math.floor(h), (h % 1) * 60, 0, 0);
      out.push({
        startsAt: slot.toISOString(),
        durationMinutes: 30,
      });
    }
  }
  return out;
}

// Returns the doctor's slot list, freshly generating any future slots that
// don't yet exist while preserving existing booked/held entries.
export function getOrCreateSlots(doctor: Doctor): DoctorSlot[] {
  const fresh = generateSlots(doctor);
  if (!doctor.slots || doctor.slots.length === 0) return fresh;
  // Preserve existing slots; merge in any new generated ones not already represented.
  const existingKeys = new Set(doctor.slots.map((s) => s.startsAt));
  const added = fresh.filter((s) => !existingKeys.has(s.startsAt));
  return [...doctor.slots, ...added].sort((a, b) =>
    a.startsAt.localeCompare(b.startsAt),
  );
}

export function isSlotFree(slot: DoctorSlot): boolean {
  if (slot.bookedByLeadId) return false;
  if (slot.heldUntil && new Date(slot.heldUntil).getTime() > Date.now()) return false;
  return true;
}
