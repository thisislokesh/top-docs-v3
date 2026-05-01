# Compliance Notes

This is not legal advice. Before launch, have an India healthcare lawyer review doctor eligibility, telemedicine practice, advertising claims, consent, medical records, and data retention.

## Telemedicine Guardrails

Based on India's Telemedicine Practice Guidelines and NMC material, the product should assume:

- Teleconsultations must be delivered by eligible registered medical practitioners.
- RMP identity and patient identity should be clear.
- Patient consent should be captured and retained.
- The same professional and ethical norms apply as in in-person care, within telemedicine limitations.
- Emergency cases should be redirected to emergency care.
- Prescription behavior must follow applicable telemedicine rules and medicine category restrictions.

Source references:

- MoHFW Telemedicine Practice Guidelines PDF: https://www.mohfw.gov.in/pdf/Telemedicine.pdf
- NMC Registered Medical Practitioner conduct page: https://www.nmc.org.in/rules-regulations/national-medical-commission-registered-medical-practitioner-professional-conduct-regulations-2023-reg/
- NMC RMP Conduct Regulations PDF surfaced by NMC search: https://www.nmc.org.in/wp-content/uploads/2023/02/NMC_RMP_Conduct_Regulations_2023.pdf

## Messaging Guardrails

Allowed direction:

- "Premier-institute trained doctors."
- "Curated second opinions."
- "Doctor-led case matching."
- "Confidential online consultations."

Avoid without legal substantiation:

- "Doctors currently working at AIIMS/PGI/Tata Memorial."
- "Top 1% doctors" unless there is a defensible selection methodology.
- "India's best doctors" as an unqualified claim.
- Guaranteed outcomes, cures, diagnosis certainty, or queue-jumping claims.

## Doctor Supply Guardrails

Before listing a doctor:

- Confirm registration details.
- Confirm current employment restrictions.
- Confirm telemedicine eligibility and comfort.
- Store credential summary and approved public bio.
- Do not imply active affiliation with an institute unless explicitly permitted.

## Patient Consent Checklist

The intake flow should capture consent for:

- Teleconsultation limitations.
- Use of WhatsApp and video conferencing for communication.
- Uploading and sharing medical records with matched doctors.
- Payment and cancellation policy.
- Data retention and deletion process.

## Data Handling

Medical records are sensitive. The production system should:

- Restrict admin access.
- Keep an audit trail.
- Avoid storing records in personal drives or chats once storage is ready.
- Encrypt storage where possible.
- Define retention and deletion policies.
- Avoid using patient data in AI tools without explicit consent and review.

## Product Safety Copy

Place near intake and confirmations:

"Top Docs is not for emergencies. If symptoms are severe, worsening, or urgent, please contact local emergency services or visit the nearest emergency department."
