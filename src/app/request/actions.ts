"use server";

import { redirect } from "next/navigation";
import { createLead } from "../board/actions";

export async function submitConsultationRequest(formData: FormData): Promise<void> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const specialty = String(formData.get("specialty") ?? "").trim();
  const symptoms = String(formData.get("symptoms") ?? "").trim();

  if (!fullName || !phone || !symptoms) {
    redirect("/request?error=missing");
  }

  await createLead({
    patientName: fullName,
    phone,
    email: email || undefined,
    specialty: specialty || undefined,
    concern: symptoms,
    source: "landing_form",
  });

  redirect("/request?ok=1");
}
