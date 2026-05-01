import { promises as fs } from "node:fs";
import path from "node:path";
import type { Board, Doctor, LeadCard } from "./types";

// On Vercel the project filesystem is read-only at runtime; only /tmp is writable
// (ephemeral — resets on cold start). Locally we keep the JSON file under ./data
// so it survives `pnpm dev` restarts.
const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "topdocs-data")
  : path.join(process.cwd(), "data");
const BOARD_PATH = path.join(DATA_DIR, "board.json");

const FIXED_NOW = "2026-05-01T09:00:00.000Z";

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
      lane: "qualification",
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
      lane: "qualified",
      symptomsSummary:
        "Stage 2 breast cancer, completed first chemo cycle, severe nausea & fatigue. Wants second opinion on regimen change.",
      reportLinks: ["https://drive.google.com/anita-pathology-report.pdf (placeholder)"],
      messages: [
        {
          id: "msg_anita_1",
          direction: "outbound",
          body: "Hi Anita, this is Top Docs concierge. Thanks for reaching out — could you share a bit about what's been happening?",
          createdAt: "2026-04-29T10:00:00.000Z",
        },
        {
          id: "msg_anita_2",
          direction: "inbound",
          body: "Hi, yes — finished one cycle, terrible nausea. Want another oncologist's view before continuing.",
          createdAt: "2026-04-29T10:30:00.000Z",
        },
        {
          id: "msg_anita_3",
          direction: "outbound",
          body: "Understood. We'll line up a senior oncologist for you. Could you share the discharge summary and pathology report?",
          createdAt: "2026-04-29T10:45:00.000Z",
        },
        {
          id: "msg_anita_4",
          direction: "inbound",
          body: "Sharing now. Please suggest someone soon, next cycle is in 8 days.",
          createdAt: "2026-04-29T11:05:00.000Z",
          aiGenerated: false,
        },
      ],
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
      id: "doc_kirti_sinha",
      name: "Dr. Kirti Sinha",
      department: "Obstetrics & Gynecology",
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
  ];
}

async function ensureFile(): Promise<void> {
  try {
    await fs.access(BOARD_PATH);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(BOARD_PATH, JSON.stringify(seedBoard(), null, 2), "utf8");
  }
}

export async function getBoard(): Promise<Board> {
  await ensureFile();
  const raw = await fs.readFile(BOARD_PATH, "utf8");
  const parsed = JSON.parse(raw) as Partial<Board>;
  const board: Board = {
    leads: parsed.leads ?? [],
    doctors: parsed.doctors ?? [],
  };
  if (!parsed.doctors) {
    board.doctors = seedDoctors();
    await fs.writeFile(BOARD_PATH, JSON.stringify(board, null, 2), "utf8");
  }
  return board;
}

export async function saveBoard(board: Board): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(BOARD_PATH, JSON.stringify(board, null, 2), "utf8");
}

export async function resetBoardFile(): Promise<Board> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const fresh = seedBoard();
  await fs.writeFile(BOARD_PATH, JSON.stringify(fresh, null, 2), "utf8");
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

export function newId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`;
}
