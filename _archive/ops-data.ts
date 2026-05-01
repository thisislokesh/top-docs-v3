export type LeadStage =
  | "New request"
  | "WhatsApp opened"
  | "Triage"
  | "Reports pending"
  | "Doctor matched"
  | "Slot offered"
  | "Payment pending"
  | "Paid"
  | "Zoom scheduled"
  | "Completed"
  | "Lost"
  | "Cancelled";

export type LeadPriority = "High" | "Medium" | "Normal";

export type Lead = {
  id: string;
  patientName: string;
  phone: string;
  age: string;
  city: string;
  specialty: string;
  concern: string;
  diagnosis: string;
  suggestedTreatment: string;
  decisionNeeded: string;
  urgency: LeadPriority;
  stage: LeadStage;
  owner: string;
  source: string;
  createdAt: string;
  lastContacted: string;
  nextAction: string;
  unread: boolean;
  emailNotified: boolean;
  reports: string[];
  notes: string[];
  timeline: Array<{
    time: string;
    title: string;
    detail: string;
  }>;
};

export type DoctorSlot = {
  id: string;
  doctor: string;
  specialty: string;
  credential: string;
  availability: string;
  fee: string;
  status: "Available" | "Held" | "Booked";
};

export type MessageTemplate = {
  id: string;
  name: string;
  stage: LeadStage;
  updatedAt: string;
  body: string;
};

export const notificationRecipients = [
  "founder@top-docs.in",
  "ops@top-docs.in",
  "doctor-coordinator@top-docs.in",
  "concierge@top-docs.in",
];

export const leadStages: Array<{
  name: LeadStage;
  description: string;
  count: number;
}> = [
  {
    name: "New request",
    description: "Lead created and email alert sent",
    count: 3,
  },
  {
    name: "Triage",
    description: "Agent collecting reports and context",
    count: 5,
  },
  {
    name: "Slot offered",
    description: "Doctor and timing shared",
    count: 4,
  },
  {
    name: "Payment pending",
    description: "Payment link shared",
    count: 2,
  },
  {
    name: "Zoom scheduled",
    description: "Consult confirmed",
    count: 6,
  },
];

export const leads: Lead[] = [
  {
    id: "lead-001",
    patientName: "R. Sharma",
    phone: "+91 98765 43210",
    age: "54",
    city: "Jaipur",
    specialty: "Gastroenterology",
    concern: "Second opinion before endoscopy",
    diagnosis: "Recurrent acidity and abdominal pain",
    suggestedTreatment: "Endoscopy suggested by local physician",
    decisionNeeded: "Whether endoscopy is urgent and what questions to ask",
    urgency: "High",
    stage: "New request",
    owner: "Unassigned",
    source: "Website intake",
    createdAt: "Today, 10:42 AM",
    lastContacted: "Not contacted",
    nextAction: "Assign owner and send first response",
    unread: true,
    emailNotified: true,
    reports: ["Prescription photo pending", "Blood report pending"],
    notes: [
      "Patient wants clarity before travelling for procedure.",
      "Family prefers evening consult.",
    ],
    timeline: [
      {
        time: "10:42 AM",
        title: "Lead created",
        detail: "Website request submitted and email alert sent to ops team.",
      },
    ],
  },
  {
    id: "lead-002",
    patientName: "A. Nair",
    phone: "+91 91234 56780",
    age: "31",
    city: "Kochi",
    specialty: "OBGYN",
    concern: "Pregnancy scan review",
    diagnosis: "Anomaly scan query",
    suggestedTreatment: "Repeat scan suggested",
    decisionNeeded: "Whether a specialist review is needed this week",
    urgency: "Medium",
    stage: "Slot offered",
    owner: "Concierge",
    source: "Instagram DM",
    createdAt: "Yesterday, 8:12 PM",
    lastContacted: "Today, 9:05 AM",
    nextAction: "Confirm 8:30 PM slot and send payment link",
    unread: false,
    emailNotified: true,
    reports: ["Scan report received", "Prescription received"],
    notes: ["Prefers female doctor.", "Hindi or English works."],
    timeline: [
      {
        time: "Yesterday, 8:12 PM",
        title: "Lead created",
        detail: "Manual lead added from Instagram DM.",
      },
      {
        time: "Today, 9:05 AM",
        title: "Slot offered",
        detail: "OBGYN slot offered for 8:30 PM.",
      },
    ],
  },
  {
    id: "lead-003",
    patientName: "M. Khan",
    phone: "+91 99887 77665",
    age: "48",
    city: "Lucknow",
    specialty: "Oncology",
    concern: "Treatment plan second opinion",
    diagnosis: "Post-biopsy treatment planning",
    suggestedTreatment: "Chemotherapy protocol discussed locally",
    decisionNeeded: "Validate treatment plan before starting chemotherapy",
    urgency: "High",
    stage: "Payment pending",
    owner: "Concierge",
    source: "Referral",
    createdAt: "Yesterday, 4:30 PM",
    lastContacted: "Today, 11:15 AM",
    nextAction: "Follow up on Razorpay confirmation",
    unread: false,
    emailNotified: true,
    reports: ["Biopsy report received", "PET CT summary received"],
    notes: ["Needs founder review for specialist match."],
    timeline: [
      {
        time: "Yesterday, 4:30 PM",
        title: "Lead created",
        detail: "Referral from existing patient family.",
      },
      {
        time: "Today, 11:15 AM",
        title: "Payment reminder sent",
        detail: "Static Razorpay link shared manually.",
      },
    ],
  },
  {
    id: "lead-004",
    patientName: "S. Mehta",
    phone: "+91 90000 12345",
    age: "62",
    city: "Delhi NCR",
    specialty: "Cardiology",
    concern: "Angioplasty recommendation review",
    diagnosis: "Coronary artery narrowing",
    suggestedTreatment: "Angioplasty advised",
    decisionNeeded: "Whether procedure is required immediately",
    urgency: "High",
    stage: "Triage",
    owner: "Founder review",
    source: "Website intake",
    createdAt: "Today, 9:18 AM",
    lastContacted: "Today, 9:35 AM",
    nextAction: "Collect angiography images and prescription",
    unread: true,
    emailNotified: true,
    reports: ["Angiography report pending", "ECG received"],
    notes: ["Family wants appointment before tomorrow evening."],
    timeline: [
      {
        time: "9:18 AM",
        title: "Lead created",
        detail: "Website request submitted and email alert sent.",
      },
      {
        time: "9:35 AM",
        title: "First response sent",
        detail: "Agent requested angiography images.",
      },
    ],
  },
];

export const doctorSlots: DoctorSlot[] = [
  {
    id: "slot-001",
    doctor: "Gastroenterology specialist",
    specialty: "Gastroenterology",
    credential: "AIIMS-trained, DM gastroenterology network",
    availability: "Tue, 8:00 PM",
    fee: "Rs. 1,500",
    status: "Available",
  },
  {
    id: "slot-002",
    doctor: "Dr. K. T. Zinnah",
    specialty: "OBGYN",
    credential: "AIIMS graduate, OBGYN specialist",
    availability: "Wed, 8:30 PM",
    fee: "Rs. 1,500",
    status: "Held",
  },
  {
    id: "slot-003",
    doctor: "Oncology second opinion panel",
    specialty: "Oncology",
    credential: "Premier cancer-centre trained network",
    availability: "Founder matched",
    fee: "Case based",
    status: "Available",
  },
  {
    id: "slot-004",
    doctor: "Cardiology specialist",
    specialty: "Cardiology",
    credential: "Premier-institute trained intervention network",
    availability: "Today, 9:30 PM",
    fee: "Rs. 2,000",
    status: "Available",
  },
];

export const messageTemplates: MessageTemplate[] = [
  {
    id: "first-response",
    name: "First response",
    stage: "New request",
    updatedAt: "Today",
    body: "Hi {patient_name}, this is Top Docs. We received your request for a {specialty} second opinion. To match you with the right doctor, please share your reports, prescription, and the key decision you need help with.",
  },
  {
    id: "ask-reports",
    name: "Ask for reports",
    stage: "Triage",
    updatedAt: "Today",
    body: "Thanks {patient_name}. Please share clear photos or PDFs of the latest reports, prescription, current diagnosis, and any treatment suggested so far. This helps us prepare the case packet before offering a slot.",
  },
  {
    id: "offer-slot",
    name: "Offer slot",
    stage: "Slot offered",
    updatedAt: "Today",
    body: "Based on your case, we can arrange a video consultation with {doctor_display_name}. Available slot: {slot_time}. Fee: {amount}. To confirm, please complete payment here: {payment_link}",
  },
  {
    id: "payment-reminder",
    name: "Payment reminder",
    stage: "Payment pending",
    updatedAt: "Today",
    body: "Hi {patient_name}, we are holding your Top Docs consultation slot until {hold_time}. Please complete the payment here to confirm: {payment_link}",
  },
  {
    id: "zoom-confirmation",
    name: "Zoom confirmation",
    stage: "Zoom scheduled",
    updatedAt: "Today",
    body: "Your Top Docs consultation is confirmed. Doctor: {doctor_display_name}. Time: {slot_time}. Zoom link: {zoom_link}. Please join 5 minutes early with reports and questions ready.",
  },
  {
    id: "feedback",
    name: "Post-consult feedback",
    stage: "Completed",
    updatedAt: "Today",
    body: "Hi {patient_name}, we hope the consultation was helpful. Was your key question answered? Please share feedback or let us know if you need a follow-up.",
  },
];

export function getLeadById(id: string) {
  return leads.find((lead) => lead.id === id);
}

export function renderTemplate(
  template: MessageTemplate,
  lead: Lead,
  slot: DoctorSlot = doctorSlots[0],
) {
  return template.body
    .replaceAll("{patient_name}", lead.patientName)
    .replaceAll("{specialty}", lead.specialty)
    .replaceAll("{doctor_display_name}", slot.doctor)
    .replaceAll("{slot_time}", slot.availability)
    .replaceAll("{amount}", slot.fee)
    .replaceAll("{payment_link}", "https://rzp.io/l/topdocs-demo")
    .replaceAll("{hold_time}", "8:00 PM today")
    .replaceAll("{zoom_link}", "https://zoom.us/j/topdocs-demo");
}
