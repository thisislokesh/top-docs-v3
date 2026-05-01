export const specialties = [
  "Gastroenterology",
  "Obstetrics and gynaecology",
  "Oncology",
  "Neurology",
  "Cardiology",
  "Complex case review",
];

export const trustSignals = [
  "Premier-institute trained specialists",
  "Doctor-led case matching",
  "Confidential online consultations",
  "Second opinions for high-stakes decisions",
];

export const mvpPrinciples = [
  "WhatsApp-first for patient communication",
  "Human concierge in the loop for trust and edge cases",
  "Operator dashboard before full patient login",
  "Manual fallback for every automation",
];

export const leadStages = [
  {
    name: "New requests",
    description: "Intake received, WhatsApp not yet opened",
    count: 4,
  },
  {
    name: "Triage",
    description: "Agent collecting reports and case context",
    count: 6,
  },
  {
    name: "Slot offered",
    description: "Doctor and timing shared with patient",
    count: 3,
  },
  {
    name: "Payment pending",
    description: "Razorpay link sent, waiting for confirmation",
    count: 2,
  },
  {
    name: "Booked",
    description: "Zoom link shared and calendar confirmed",
    count: 5,
  },
];

export const sampleLeads = [
  {
    patient: "R. Sharma",
    specialty: "Gastroenterology",
    concern: "Second opinion before endoscopy",
    stage: "Triage",
    priority: "High",
    owner: "Concierge",
    nextStep: "Ask for previous prescription and reports",
  },
  {
    patient: "A. Nair",
    specialty: "OBGYN",
    concern: "Pregnancy scan review",
    stage: "Slot offered",
    priority: "Medium",
    owner: "Dr. Kirti",
    nextStep: "Confirm 8:30 PM slot and send payment link",
  },
  {
    patient: "M. Khan",
    specialty: "Oncology",
    concern: "Treatment plan second opinion",
    stage: "Payment pending",
    priority: "High",
    owner: "Concierge",
    nextStep: "Follow up on Razorpay confirmation",
  },
];

export const doctorSlots = [
  {
    doctor: "Gastroenterology specialist",
    credential: "AIIMS-trained, DM gastroenterology network",
    availability: "Tue, Thu - 8:00 PM to 10:00 PM",
    price: "Rs. 1,500",
  },
  {
    doctor: "Dr. K. T. Zinnah",
    credential: "AIIMS graduate, OBGYN specialist",
    availability: "Mon, Wed, Sat - 7:30 PM to 9:30 PM",
    price: "Rs. 1,500",
  },
  {
    doctor: "Oncology second opinion panel",
    credential: "Premier cancer-centre trained network",
    availability: "By concierge matching",
    price: "Case based",
  },
];

export const automationSteps = [
  {
    name: "Lead capture",
    status: "Build now",
    detail: "Mobile intake form with WhatsApp handoff.",
  },
  {
    name: "Conversation",
    status: "Pilot manually",
    detail: "Agent scripts first, WhatsApp Business API later.",
  },
  {
    name: "Payment",
    status: "Fast path",
    detail: "Static Razorpay link now, generated links plus webhooks next.",
  },
  {
    name: "Consult link",
    status: "Fast path",
    detail: "Manual Zoom link now, API-created meetings after slot logic is stable.",
  },
];
