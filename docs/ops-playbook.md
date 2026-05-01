# Ops Playbook

## Operating Model

Use a high-touch concierge workflow until the same steps repeat enough to automate safely.

Principle: every lead must have exactly one next action and one owner.

## Lead Intake

When a new request arrives:

1. Check urgency and specialty fit.
2. If urgency is high, prioritize a same-day or next-day consultation where possible.
3. Send WhatsApp opener.
4. Ask for reports, prescriptions, diagnosis, and the decision they need help with.
5. Assign a specialty.
6. Match a doctor or mark "needs founder review."

## WhatsApp Opener

Hi, this is Top Docs. We help patients get second opinions from premier-institute trained specialists. To match you with the right doctor, please share:

- Patient age and city
- Main diagnosis or concern
- Current treatment suggested
- Reports or prescriptions available
- How urgent this decision is

If symptoms are severe or rapidly worsening, we can still help arrange a consult, but please do not delay local medical care while waiting for the appointment.

## Slot Offer

Based on the case details, we can arrange a video consultation with a specialist in {specialty}.

Available slot:

- Doctor: {doctor_display_name}
- Time: {slot_time}
- Fee: Rs. {amount}
- Mode: Zoom video consultation

To confirm the slot, please complete payment here: {payment_link}

## Payment Follow-Up

We are holding the slot for you until {hold_time}. Once payment is complete, please share the payment confirmation here. We will then send the Zoom link and preparation instructions.

## Zoom Confirmation

Your Top Docs consultation is confirmed.

- Doctor: {doctor_display_name}
- Time: {slot_time}
- Zoom: {zoom_link}

Please join 5 minutes early and keep reports, prescriptions, and questions ready.

## Post-Consult Follow-Up

Hi, we hope the consultation was helpful. Please reply with:

- Was your key question answered?
- Do you need help booking a follow-up?
- Any feedback for the Top Docs team?

## Manual Fallbacks

If Razorpay integration is not ready:

- Use the static payment link.
- Ask the patient to share payment confirmation.
- Mark payment as manually verified.

If Zoom integration is not ready:

- Create a meeting manually.
- Paste the link into the appointment record.
- Send the confirmation message manually.

If WhatsApp API is not ready:

- Use a shared business WhatsApp device/account.
- Maintain lead status in the operator console.
- Keep scripts versioned in this playbook.
