export type LaneId =
  | "new_inquiry"
  | "link_sent"
  | "booking_held"
  | "paid"
  | "zoom_scheduled"
  | "completed"
  | "lost";

export type MessageDirection = "outbound" | "inbound";

export type Message = {
  id: string;
  direction: MessageDirection;
  body: string;
  createdAt: string;
  aiGenerated?: boolean;
};

export type Appointment = {
  doctorName: string;
  specialty: string;
  scheduledFor: string;
  fee: string;
  patientConfirmed: boolean;
};

export type PaymentInfo = {
  razorpayLink?: string;
  amount?: string;
  receivedAt?: string;
};

export type ZoomInfo = {
  link?: string;
  sentAt?: string;
};

export type PrescriptionInfo = {
  link?: string;
  notes?: string;
  sentAt?: string;
};

export type LeadSource = "landing_form" | "direct_whatsapp" | "manual";

export type LeadCard = {
  id: string;
  patientName: string;
  phone: string;
  email?: string;
  city?: string;
  specialty?: string;
  concern: string;
  source: LeadSource;
  patientInitiated: boolean;
  lane: LaneId;
  messages: Message[];
  symptomsSummary?: string;
  reportLinks?: string[];
  shortlistMessage?: string;
  shortlistDoctorIds?: string[];
  shortlistSentAt?: string;
  selectedDoctorId?: string;
  selectedSlotStartsAt?: string;
  appointment?: Appointment;
  payment?: PaymentInfo;
  zoom?: ZoomInfo;
  prescription?: PrescriptionInfo;
  confirmationMessage?: string;
  lostReason?: string;
  createdAt: string;
  updatedAt: string;
};

export type DoctorSlot = {
  startsAt: string;
  durationMinutes: number;
  bookedByLeadId?: string;
  heldUntil?: string;
};

export type Doctor = {
  id: string;
  name: string;
  department: string;
  hospital?: string;
  qualification?: string;
  yearsExperience?: number;
  expertise?: string;
  preferredDays: string[];
  preferredTimeSlot?: string;
  consultationFee?: string;
  phone?: string;
  email?: string;
  agreementLink?: string;
  agreementSignedAt?: string;
  notes?: string;
  slots?: DoctorSlot[];
  createdAt: string;
  updatedAt: string;
};

export type Board = {
  leads: LeadCard[];
  doctors: Doctor[];
};

export type AdvancePayload = {
  symptomsSummary?: string;
  reportLinks?: string[];
  appointment?: Appointment;
  payment?: PaymentInfo;
  zoom?: ZoomInfo;
  prescription?: PrescriptionInfo;
  appointmentConfirmed?: boolean;
};
