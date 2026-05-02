"use server";

import { redirect } from "next/navigation";
import { createLead, generateShortlistMessage } from "../board/actions";

export async function submitConsultationRequest(formData: FormData): Promise<void> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const specialty = String(formData.get("specialty") ?? "").trim();
  const symptoms = String(formData.get("symptoms") ?? "").trim();

  if (!fullName || !phone || !symptoms) {
    redirect("/request?error=missing");
  }

  const created = await createLead({
    patientName: fullName,
    phone,
    email: email || undefined,
    specialty: specialty || undefined,
    concern: symptoms,
    source: "landing_form",
  });

  // Auto-build the doctor shortlist for this patient so ops sees a ready-to-send
  // WhatsApp message + booking link the moment the lead lands in the dashboard.
  try {
    await generateShortlistMessage(created.leadId);
  } catch {
    // Non-fatal: lead is created, ops can manually regenerate from the dashboard.
  }

  redirect("/request?ok=1");
}
