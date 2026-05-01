# Technical Plan

## Selected Starter Stack

This repo uses:

- Next.js App Router
- TypeScript
- Tailwind CSS
- lucide-react

The app is intentionally lightweight so the first production version can be deployed quickly and changed often.

## Proposed Production Architecture

Frontend:

- Next.js on Vercel or similar.
- Patient intake page.
- Admin/operator console behind authentication.
- Optional patient magic-link status page after MVP.

Backend:

- Supabase Postgres or managed Postgres.
- Supabase Storage or S3-compatible storage for case documents.
- Server-side API routes for lead creation, payment link creation, webhook handling, and Zoom meeting creation.

Auth:

- Admin login first.
- Patient auth later, preferably magic links instead of passwords.

Integrations:

- WhatsApp Business API through a BSP if direct Meta setup is slow.
- Razorpay Payment Links API and webhooks.
- Zoom OAuth/server-to-server app for meeting creation.

## Integration Order

1. Database and admin login.
2. Lead create/read/update.
3. Payment status field with static payment link.
4. Case document upload.
5. Razorpay Payment Links API.
6. Razorpay webhooks.
7. Zoom API.
8. WhatsApp API templates and automated reminders.

## Environment Variables

See `.env.example`.

## Razorpay Notes

Razorpay Payment Links can be created from the Dashboard or APIs and shared over channels like SMS, email, or social media. The docs also support webhooks for status updates.

Official docs:

- https://razorpay.com/docs/payments/payment-links/
- https://razorpay.com/docs/api/payments/payment-links/

## Zoom Notes

Zoom's API can create and manage meetings server-side. For production, use current Zoom Marketplace documentation and server-side authentication, not client-side secrets.

Official docs:

- https://developers.zoom.us/docs/api/
- https://developers.zoom.us/docs/integrations/

## First Backend Iteration

Use one database table per core object:

- patient_leads
- case_documents
- doctors
- availability_slots
- appointments
- payments
- conversation_events
- consents
- audit_events

Keep the schema boring. The important thing is visibility into the workflow, not clever abstractions.
