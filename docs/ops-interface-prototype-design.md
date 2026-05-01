# Ops Interface Prototype Design

## Product Decision

For the first prototype, Top Docs should build an internal **Ops Interface** for the human concierge. Patients do not need to log in yet. Patients interact through the website intake form and WhatsApp. The human agent uses the Ops Interface as the source of truth.

The goal is not to automate the full conversation on day one. The goal is to make the human-led workflow consistent, fast, and trackable.

## Core Idea

The agent should never ask:

- Who is this patient?
- What did they request?
- Which doctor should I offer?
- What message should I send next?
- Has the patient paid?
- Has the Zoom link been sent?

The Ops Interface should answer these in one place.

## Primary User

**Concierge / agent**

- Handles incoming patient requests.
- Sends WhatsApp messages manually.
- Coordinates doctor slots.
- Collects payment confirmation.
- Sends Zoom details.
- Updates lead status.

Secondary users:

- Founder/admin: monitors pipeline and configures doctors/slots.
- Doctor: may later receive a case packet view, but not required for v1.

## Recommended Prototype Scope

Build these four internal areas:

1. **Lead Inbox**
2. **Lead Detail Workbench**
3. **Doctor Availability**
4. **Message Templates**

Also include a small **Lead Notification** layer:

- Email notification to founding/ops team when a new patient request is submitted.
- In-app "New" stage and unread indicator in the Lead Inbox.
- Optional later alert to WhatsApp group once WhatsApp API is integrated.

Avoid for v1:

- Patient login.
- Doctor login.
- Fully automated WhatsApp bot.
- WhatsApp Business API integration.
- Complex calendar sync.
- In-app payments.
- Full medical record system.

## Screen 1: Lead Inbox

Purpose: show every patient request and what needs attention.

Layout:

```text
Top Docs Ops
--------------------------------------------------------------------------------
Metrics: New leads | Triage | Slot offered | Payment pending | Booked today

Filters: Stage | Specialty | Priority | Owner | Source

Lead table
--------------------------------------------------------------------------------
Patient        Specialty      Stage             Priority   Owner      Next action
R. Sharma      Gastro         Triage            High       Agent      Ask reports
A. Nair        OBGYN          Slot offered      Medium     Agent      Send payment
M. Khan        Oncology       Payment pending   High       Agent      Verify payment
```

Important columns:

- Patient name
- WhatsApp number
- Specialty
- Stage
- Priority
- Owner
- Last contacted
- Next action
- Created time

Primary actions:

- Open lead
- Mark priority
- Assign owner
- Change stage

Design feel:

- Dense, utilitarian, CRM-like.
- No marketing-style cards.
- Optimized for scanning.

## Screen 2: Lead Detail Workbench

Purpose: one screen where the agent can run the full conversion workflow.

Layout:

```text
Lead: R. Sharma                         Stage: Triage       Priority: High
--------------------------------------------------------------------------------

LEFT PANEL                       CENTER PANEL                    RIGHT PANEL
Patient summary                  Workflow checklist              Doctor availability
- Name                           [x] Intake received             Gastro specialist
- Age / city                     [ ] Reports requested           Tue 8:00 PM
- WhatsApp                       [ ] Reports received            Thu 8:30 PM
- Concern                        [ ] Doctor matched              Fee: Rs. 1,500
- Specialty                      [ ] Slot offered
- Source                         [ ] Payment sent                Suggested actions
                                  [ ] Payment confirmed           [Offer this slot]
Case details                      [ ] Zoom link sent              [Mark booked]
- Current diagnosis
- Suggested treatment
- Decision needed
- Urgency
- Uploaded files

--------------------------------------------------------------------------------
WhatsApp composer
Template: Ask for reports

"Hi, this is Top Docs..."

[Copy message] [Open WhatsApp] [Mark message sent]
--------------------------------------------------------------------------------
Internal notes / timeline
```

The lead workbench is the most important screen.

It should show:

- Patient details.
- Case summary.
- Reports checklist.
- Current workflow stage.
- Suggested next action.
- Recommended message.
- Available doctor slots.
- Payment link/status.
- Zoom link/status.
- Timeline of actions.

## How The Human Sends WhatsApp Messages

For v1, we should not integrate WhatsApp API yet.

Use this manual but structured flow:

1. Agent opens a lead in Ops Interface.
2. Agent selects a message template.
3. System pre-fills patient-specific variables:
   - patient name
   - specialty
   - doctor display name
   - slot time
   - fee
   - payment link
4. Agent clicks **Copy message**.
5. Agent clicks **Open WhatsApp**.
6. WhatsApp Web opens `wa.me/<phone>?text=<encoded-message>`.
7. Agent reviews and sends manually.
8. Agent returns to Ops Interface and clicks **Mark message sent**.

This gives speed without losing human judgment.

Why this is better for v1:

- No WhatsApp API approval delay.
- No template approval dependency.
- Agent can personalize sensitive healthcare conversations.
- You still get process tracking inside the Ops Interface.

## New Lead Notifications

There is one critical operational risk: a patient submits a request and nobody notices quickly. The first prototype should include notifications even if WhatsApp integration is deferred.

### V1 Recommendation: Email First

When a patient submits the website intake form:

1. Create the lead in the system.
2. Set stage to **New request**.
3. Set priority based on the form's urgency field.
4. Send an email notification to the founding/ops group.
5. Show the lead at the top of the Lead Inbox with a **New** badge.

Email is the right first notification channel because:

- It is simpler than WhatsApp Business API.
- It does not require template approvals.
- It is easy to send to 3-4 founding team members.
- It creates a searchable audit trail.
- It can be replaced or supplemented later.

### Notification Email Recipients

Configure a small list:

- Founder/admin 1
- Founder/admin 2
- Doctor-founder or supply-side coordinator
- Ops/concierge inbox

This should live in environment configuration initially:

```env
LEAD_NOTIFICATION_EMAILS=founder1@example.com,founder2@example.com,ops@example.com
```

### Notification Email Content

Subject:

```text
New Top Docs lead: {specialty} - {patient_name}
```

Body:

```text
A new patient request has been submitted.

Patient: {patient_name}
Phone: {phone}
Specialty: {specialty}
Urgency: {urgency}
Concern: {short_summary}
Source: {source}

Open in Ops:
{lead_url}
```

Avoid including uploaded reports or detailed medical records in the notification email. Keep the email as an alert and link back to the Ops Interface for sensitive details.

### Optional V1.5: Team WhatsApp Alert

After the core prototype is stable, we can add a WhatsApp alert to 3-4 team members.

There are two options:

1. **Official WhatsApp Business API**
   - Best long-term.
   - Requires templates for business-initiated notifications.
   - More setup effort.

2. **Manual fallback**
   - Ops Interface shows a "Copy internal alert" button.
   - Founder pastes it into a team WhatsApp group.
   - No API dependency.

For v1, email is enough.

## WhatsApp Composer States

Templates to include:

- First response
- Ask for reports
- Explain second opinion process
- Offer doctor slot
- Send payment link
- Payment reminder
- Confirm appointment
- Send Zoom link
- Post-consult feedback

Each template should have:

- Template name
- Editable message body
- Variables
- Copy button
- Open WhatsApp button
- Mark sent button

Example:

```text
Template: Offer slot

Hi {patient_name}, based on your case details, we can arrange a video
consultation with a {specialty} specialist.

Available slot:
Doctor: {doctor_display_name}
Time: {slot_time}
Fee: Rs. {amount}

To confirm the slot, please complete payment here:
{payment_link}
```

## Screen 3: Doctor Availability

Purpose: let the team maintain a simple list of slots.

Layout:

```text
Doctor Availability
--------------------------------------------------------------------------------
Doctor / Specialty      Credential summary         Available slots      Fee
Gastro specialist       AIIMS-trained network      Tue 8 PM, Thu 8 PM   Rs. 1,500
Dr. K. T. Zinnah        AIIMS graduate, OBGYN      Mon 7:30 PM          Rs. 1,500
Oncology panel          Curated specialist panel   Case based           Custom

[Add slot] [Block slot] [Edit fee] [Mark booked]
```

For v1, availability can be very basic:

- Doctor name or display name.
- Specialty.
- Credential summary.
- Fee.
- Fixed slots.
- Slot status: available, held, booked, cancelled.

No doctor calendar integration required initially.

## Screen 4: Message Templates

Purpose: allow founders/ops to improve conversation scripts without code changes.

Layout:

```text
Message Templates
--------------------------------------------------------------------------------
Template name              Used at stage              Last updated
First response             New request                Today
Ask for reports            Triage                     Today
Offer slot                 Slot offered               Today
Payment reminder           Payment pending            Today
Zoom confirmation          Booked                     Today
Post-consult feedback      Completed                  Today
```

Each template editor:

- Template name
- Stage
- Message body
- Available variables
- Preview with sample patient

## Lead Stages

Use these stages in the prototype:

1. New request
2. WhatsApp opened
3. Triage
4. Reports pending
5. Doctor matched
6. Slot offered
7. Payment pending
8. Paid
9. Zoom scheduled
10. Completed
11. Lost
12. Cancelled

## Data Visible On Lead Detail

Patient:

- Name
- Phone
- Age
- City
- Source

Case:

- Specialty requested
- Concern summary
- Existing diagnosis
- Current suggested treatment
- Reports available
- Urgency
- Key decision question

Ops:

- Stage
- Priority
- Owner
- Next action
- Internal notes
- Timeline

Booking:

- Doctor
- Slot
- Fee
- Payment link
- Payment status
- Zoom link

## Interaction Flow

```text
New lead arrives
  -> System creates lead
  -> System emails founding/ops group
  -> Lead appears at top of inbox with New badge
  -> Agent opens lead
  -> Agent clicks First response template
  -> Agent opens WhatsApp and sends message
  -> Agent marks WhatsApp opened
  -> Patient sends reports
  -> Agent updates case packet
  -> Agent selects doctor/slot
  -> Agent sends offer slot template
  -> Patient pays
  -> Agent marks paid or webhook marks paid later
  -> Agent creates Zoom link manually
  -> Agent sends Zoom confirmation
  -> Consultation happens
  -> Agent records outcome and sends feedback template
```

## Prototype Navigation

Recommended left sidebar:

```text
Top Docs Ops
-------------
Leads
Availability
Templates
Reports
Settings
```

For the first clickable prototype, only these need to work:

- Leads
- Lead detail
- Availability
- Templates

Reports and Settings can be placeholders.

## Visual Design Direction

Tone:

- Premium but operational.
- Calm, clinical, trustworthy.
- More like a concierge CRM than a SaaS landing page.

Colors:

- Deep teal for primary navigation and important actions.
- White and soft grey backgrounds for readability.
- Muted gold for premium status.
- Soft red only for overdue/payment-pending alerts.

UI density:

- Desktop-first.
- Tables and side panels.
- Small, clear controls.
- No oversized hero sections.
- No decorative cards inside cards.

## MVP Button Labels

Lead inbox:

- Open lead
- Assign
- Change stage

Lead detail:

- Copy message
- Open WhatsApp
- Mark sent
- Offer this slot
- Mark payment sent
- Mark paid
- Add Zoom link
- Mark completed

Availability:

- Add slot
- Hold slot
- Mark booked
- Release slot

Templates:

- Preview
- Save template

## Build Recommendation After Approval

If this design is approved, build the first clickable prototype with static/sample data:

- `/ops` lead inbox
- `/ops/leads/[id]` lead detail workbench
- `/ops/availability` doctor availability
- `/ops/templates` message template manager
- New lead notification behavior represented in the UI

No backend required for the first prototype. Use mock data and local component state. Once the flow feels right, wire it to a database.

For the real MVP after the clickable prototype:

- Add a lead submission API.
- Store the lead in the database.
- Send email notifications using a transactional email provider.
- Keep WhatsApp team alerts out of scope until the flow is stable.

## Open Questions For Review

1. Should the first Ops Interface be desktop-only, or do agents need mobile support too?
2. Should doctor names be visible to agents immediately, or only after founder approval?
3. Should the payment link be one static Razorpay link or generated per doctor/slot?
4. Should uploaded reports be part of v1, or should agents collect them over WhatsApp initially?
5. Should the patient see a lightweight status page after submitting the form, or only WhatsApp follow-up?
6. Who should receive new lead notification emails?
