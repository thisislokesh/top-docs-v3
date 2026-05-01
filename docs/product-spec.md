# Product Spec

## Product

Top Docs is a premium second opinion teleconsultation concierge for Indian patients who need clarity from premier-institute trained specialists.

## MVP Scope

The MVP should support one complete workflow:

1. Patient requests a consultation.
2. Concierge contacts patient on WhatsApp.
3. Concierge collects missing case details and reports.
4. Concierge selects a doctor and offers slots.
5. Patient pays.
6. Concierge books a Zoom consult.
7. Patient receives consult details and preparation instructions.
8. Concierge marks consultation complete and records outcome notes.

## Users

Patient:

- Needs clarity before a medical decision.
- May be anxious and may not understand which specialist is appropriate.
- Prefers WhatsApp over account creation.

Concierge/agent:

- Owns demand-side conversion.
- Needs a worklist, stage tracking, scripts, and fast links.

Doctor:

- Provides the consultation.
- Needs complete case context before the call.
- Needs controlled slots and patient details.

Admin/founder:

- Manages doctors, specialties, pricing, payments, and quality.

## Core Screens

Patient intake:

- Name
- WhatsApp number
- Specialty or "not sure"
- Patient location
- Case summary
- Urgency
- Existing diagnosis
- Requested decision support
- Consent checkbox
- Optional file upload

Operator console:

- Lead pipeline
- Patient profile
- Conversation status
- Case documents checklist
- Specialty and doctor assignment
- Slot selector
- Payment status
- Zoom link status
- Notes and audit timeline

Doctor availability:

- Doctor profile
- Specialty
- Credential summary
- Price
- Available slots
- Slot hold/booking status

## Lead Stages

- New request
- WhatsApp opened
- Triage
- Reports pending
- Doctor matched
- Slot offered
- Payment pending
- Paid
- Zoom scheduled
- Completed
- Cancelled
- Lost

## Data Model

PatientLead:

- id
- patient_name
- phone
- age
- gender
- city
- specialty_requested
- concern_summary
- urgency
- status
- source
- created_at

CaseDocument:

- id
- lead_id
- file_url
- file_type
- uploaded_by
- created_at

Doctor:

- id
- display_name
- specialty
- credential_summary
- registration_number
- telemedicine_eligible
- active

AvailabilitySlot:

- id
- doctor_id
- starts_at
- ends_at
- status
- price_inr

Appointment:

- id
- lead_id
- doctor_id
- slot_id
- status
- zoom_url
- created_at

Payment:

- id
- lead_id
- appointment_id
- amount_inr
- provider
- provider_reference
- payment_link
- status
- paid_at

ConversationEvent:

- id
- lead_id
- channel
- direction
- template_name
- body
- created_at

Consent:

- id
- lead_id
- consent_type
- consent_text_version
- accepted_at
- ip_address

AuditEvent:

- id
- actor_id
- entity_type
- entity_id
- action
- metadata_json
- created_at

## Integrations

Phase 1:

- Static Razorpay payment link.
- Manual WhatsApp messaging.
- Manual Zoom link creation.

Phase 2:

- WhatsApp Business API or BSP.
- Razorpay Payment Links API.
- Razorpay webhooks.
- Zoom meeting creation API.

Phase 3:

- Doctor calendar sync.
- Patient magic-link status page.
- Case file storage and retention policy.
- Post-consult feedback and follow-up reminders.

## Acceptance Criteria For First Real Pilot

- A patient can submit a request on mobile.
- The team can see every request in a dashboard.
- Every lead has an owner, stage, and next action.
- The team can record payment status.
- The team can record and share Zoom details.
- The system can export or review consultation history.
- No UI copy claims active employment at a specific institute unless approved.
