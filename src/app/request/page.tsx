import Link from "next/link";
import { submitConsultationRequest } from "./actions";

export const dynamic = "force-dynamic";

const SPECIALTIES = [
  "Cardiology",
  "Gastroenterology",
  "Obstetrics & Gynecology",
  "Orthopedics",
  "Oncology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Endocrinology",
  "Other",
];

export default async function RequestPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  return (
    <main className="min-h-screen bg-[#fbfaf6] text-[#1a1a1a]">
      <div className="max-w-[920px] mx-auto px-6 pt-24 pb-32">
        <div className="text-center">
          <h1
            className="text-[44px] sm:text-[56px] leading-[1.05] tracking-tight"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: "italic" }}
          >
            Request a Consultation
          </h1>
          <p className="mt-3 text-[15px] text-[#3b3b3b]">
            Please provide your details for a confidential priority callback.
          </p>
        </div>

        {ok ? (
          <div className="mt-12 mx-auto max-w-[640px] rounded-md border border-[#1d6b62]/30 bg-[#e6f0ee] text-[#173f45] px-5 py-4 text-[14px]">
            <strong className="font-semibold">Thanks — we&rsquo;ve received your request.</strong>{" "}
            Our concierge will reach out on WhatsApp within a few hours.
            <div className="mt-3 text-[12.5px] text-[#3b423f]">
              [Internal note for prototype testers]{" "}
              <Link href="/board" className="underline hover:text-[#1d6b62]">
                Open the operations board →
              </Link>
            </div>
          </div>
        ) : null}

        {error === "missing" ? (
          <div className="mt-12 mx-auto max-w-[640px] rounded-md border border-[#a9353f]/30 bg-[#fce6e8] text-[#7a1b24] px-5 py-3 text-[14px]">
            Please fill in your name, phone number, and a brief description of symptoms.
          </div>
        ) : null}

        <form action={submitConsultationRequest} className="mt-14 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-8">
            <FormField label="Full name" name="fullName" required />
            <FormField label="Phone number" name="phone" required type="tel" inputMode="tel" />
            <FormField label="Email address" name="email" type="email" inputMode="email" />
            <FormField label="Clinical specialty" name="specialty" type="select" options={SPECIALTIES} />
          </div>

          <FormField label="Description of symptoms" name="symptoms" type="textarea" required />

          <div className="pt-6 flex justify-center">
            <button
              type="submit"
              className="rounded-full bg-[#0c0c0c] text-white text-[15px] font-medium px-9 py-3.5 hover:bg-[#1d6b62] transition"
            >
              Request My Consultation
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

function FormField({
  label,
  name,
  required,
  type = "text",
  inputMode,
  options,
}: {
  label: string;
  name: string;
  required?: boolean;
  type?: "text" | "tel" | "email" | "select" | "textarea";
  inputMode?: "tel" | "email" | "text";
  options?: string[];
}) {
  const labelEl = (
    <label
      htmlFor={name}
      className="block text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#1a1a1a]"
    >
      {label}
    </label>
  );

  const baseInput =
    "w-full bg-transparent border-0 border-b border-[#1a1a1a] focus:border-[#1d6b62] focus:outline-none focus:ring-0 px-0 py-2 text-[16px] placeholder:text-[#9a9a9a]";

  if (type === "textarea") {
    return (
      <div>
        {labelEl}
        <textarea
          id={name}
          name={name}
          rows={4}
          required={required}
          className={`${baseInput} resize-none`}
        />
      </div>
    );
  }

  if (type === "select") {
    return (
      <div>
        {labelEl}
        <select
          id={name}
          name={name}
          defaultValue=""
          className={`${baseInput} appearance-none bg-[length:8px] bg-no-repeat bg-[right_4px_center] bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 8 5%22><path fill=%22%231a1a1a%22 d=%22M0 0l4 5 4-5z%22/></svg>')]`}
        >
          <option value="" disabled>
            Select…
          </option>
          {(options ?? []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div>
      {labelEl}
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        inputMode={inputMode}
        className={baseInput}
      />
    </div>
  );
}
