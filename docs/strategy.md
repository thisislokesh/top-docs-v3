# Top Docs Strategy

## Context

Top Docs is at a pre-PMF but promising stage: around 10 real teleconsultations have happened, the doctors have a premium network, and the trust-building Instagram content already points to the core wedge: wrong diagnosis anxiety and high-stakes second opinions.

The strongest positioning is not "generic online doctor booking." It is "doctor-led access to premier-institute trained specialists for second opinions." That allows premium pricing, higher trust, and a narrower operational workflow.

## Plan A vs Plan B

### Plan A: WhatsApp Concierge Automation

Patient submits a request, Top Docs opens WhatsApp, a concierge qualifies the case, shares available doctor slots, collects payment, and sends a Zoom link.

Pros:

- Fastest to ship.
- Matches how Indian patients already buy trust-heavy healthcare services.
- Keeps human reassurance where it matters most.
- Avoids premature auth, patient dashboards, and complex self-serve scheduling.
- Lets the team learn what patients ask, where they hesitate, and which specialties convert.

Cons:

- Requires operational discipline.
- Agent scripts and handoff quality matter.
- Harder to scale without good internal tooling.

### Plan B: Patient Portal

Patient logs in, books appointment, pays, uploads documents, and sees the Zoom link inside the app, with WhatsApp reminders around it.

Pros:

- Cleaner long-term patient experience.
- Easier to standardize once traffic is high.
- Good for repeat users and structured medical records.

Cons:

- Slower to build.
- More friction for first-time patients.
- Requires auth, storage, payment state, slot inventory, reminders, and support workflows before enough demand is proven.

## Recommendation

Build Plan A+:

1. Create a patient intake page.
2. Route every request to an internal operator console.
3. Use WhatsApp as the primary conversion channel.
4. Keep payment and Zoom manual with static links for the first pilot.
5. Add automation only after the manual workflow is stable.

This gives you a real product without forcing patients into a full web app too early.

## Positioning

Use:

- "Second opinions from premier-institute trained specialists."
- "Doctor-led case matching."
- "Trusted, confidential, online."
- "For complex or high-stakes medical decisions."

Avoid unless legally reviewed and substantiated:

- "Doctors currently working at AIIMS/PGI/Tata Memorial."
- "Top 1% doctors" as a factual claim without a clear selection methodology.
- Guaranteed diagnosis, guaranteed cure, or treatment outcome language.
- Any statement implying emergency care availability.

## Early Metrics

- Lead to WhatsApp conversation rate.
- WhatsApp conversation to paid consult rate.
- Time from lead to first agent response.
- Time from payment to Zoom link sent.
- Specialty-wise conversion.
- Refund/cancellation rate.
- Patient satisfaction after consultation.

## First 30 Days

Week 1:

- Ship intake page and operator console.
- Use static Razorpay link.
- Use manual Zoom creation.
- Write WhatsApp scripts and consent copy.

Week 2:

- Add a real database.
- Track lead stages and next actions.
- Add admin-only login.
- Add case document upload if operationally required.

Week 3:

- Generate Razorpay Payment Links per appointment.
- Add Razorpay webhooks for paid status.
- Add agent notification when payment is received.

Week 4:

- Add Zoom API meeting creation.
- Add calendar invites and automated WhatsApp confirmations.
- Review conversion data and decide whether a patient portal is justified.
