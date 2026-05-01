# Top Docs Platform

Top Docs is a hobby-stage second opinion teleconsultation platform for patients who need access to premium, premier-institute trained specialists. The first product direction is a WhatsApp-first concierge workflow: capture patient requests on the web, qualify and reassure patients over WhatsApp, collect payment, then schedule a Zoom consultation.

This repo starts with a runnable Next.js prototype plus product docs. The landing page at `top-docs.in` can remain separate for now; the platform work should focus on making consultations repeatable and measurable.

## Current Public Inputs

- `https://top-docs.in` returned a Replit "This app isn't live yet" / 404 page when checked on 2026-04-30.
- `https://www.instagram.com/topdocs_/` is public and shows: "Wrong diagnosis costs lives. Second opinions by India's top doctors. Trusted. Confidential. Online."
- The business context is early demand: around 10 completed teleconsultations and a small founding doctor network.

## MVP Recommendation

Build Plan A+, not a full portal yet:

- Patient web intake with clear premium positioning and consent language.
- Internal operator console for leads, triage stage, doctor matching, slot status, payment status, and Zoom link status.
- WhatsApp-first patient communication, initially human-led.
- Static Razorpay payment link in the first pilot; generated payment links and webhooks later.
- Manual Zoom link creation first; Zoom API once slot logic is stable.

The full patient login flow can come after the workflow repeats reliably and conversion bottlenecks are visible.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- lucide-react icons

Future production services:

- Supabase or Postgres for leads, doctors, appointments, payments, audit events, and case files.
- WhatsApp Business API via Meta, Interakt, Twilio, or another India-friendly BSP.
- Razorpay Payment Links and webhooks.
- Zoom API for meeting creation.

## Run Locally

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

Useful routes:

- `/` - patient-facing intake and MVP positioning
- `/ops` - internal concierge/operator console prototype

## Docs

- [Strategy](docs/strategy.md)
- [Product Spec](docs/product-spec.md)
- [Workflow Diagram](docs/top-docs-workflow.md)
- [Ops Playbook](docs/ops-playbook.md)
- [Compliance Notes](docs/compliance-notes.md)
- [Technical Plan](docs/technical-plan.md)

## Status

The UI currently uses sample data only. No database, authentication, payments, WhatsApp, or Zoom APIs are wired yet.
