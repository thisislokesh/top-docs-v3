import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  MessageCircle,
  ShieldCheck,
  Stethoscope,
  Video,
} from "lucide-react";
import { mvpPrinciples, specialties, trustSignals } from "@/lib/product";

export default function Home() {
  const whatsappHref =
    "https://wa.me/?text=Hi%20Top%20Docs%2C%20I%20want%20to%20request%20a%20second%20opinion%20consultation.";

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#172321]">
      <header className="border-b border-[#dfe6df] bg-white/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div>
            <p className="text-xl font-semibold tracking-tight text-[#12363c]">
              Top Docs
            </p>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#7b5b18]">
              Premium teleconsultation concierge
            </p>
          </div>
          <nav className="hidden items-center gap-6 text-sm font-medium text-[#526260] md:flex">
            <a href="#how-it-works" className="hover:text-[#12363c]">
              Flow
            </a>
            <a href="#intake" className="hover:text-[#12363c]">
              Request
            </a>
            <Link href="/ops" className="hover:text-[#12363c]">
              Ops
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="border-b border-[#dfe6df] bg-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
            <div className="flex flex-col justify-center">
              <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-lg border border-[#d8c37a] bg-[#fff9df] px-3 py-2 text-sm font-semibold text-[#6c4b00]">
                <ShieldCheck size={16} aria-hidden="true" />
                Trusted. Confidential. Online.
              </div>
              <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-normal text-[#12363c] sm:text-5xl">
                Second opinions from premier-institute trained specialists.
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-[#526260]">
                Top Docs is being built as a doctor-led concierge for patients
                who need clarity before high-stakes medical decisions. The MVP
                keeps the experience simple: request help, speak to a concierge
                on WhatsApp, pay, and join a scheduled video consultation.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#intake"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#a9353f] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#922d36]"
                >
                  Request a consult
                  <ArrowRight size={17} aria-hidden="true" />
                </a>
                <Link
                  href="/ops"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#b9c8c5] bg-white px-5 text-sm font-semibold text-[#12363c] transition hover:border-[#12363c]"
                >
                  Open ops console
                  <ClipboardList size={17} aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {trustSignals.map((signal) => (
                  <div
                    key={signal}
                    className="flex items-center gap-3 text-sm font-medium text-[#3e504d]"
                  >
                    <CheckCircle2
                      className="shrink-0 text-[#1d6b62]"
                      size={18}
                      aria-hidden="true"
                    />
                    {signal}
                  </div>
                ))}
              </div>
            </div>

            <div
              id="intake"
              className="rounded-lg border border-[#dfe6df] bg-[#f7f8f6] p-5 shadow-sm"
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#8f2f38]">
                    Patient request
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold text-[#12363c]">
                    Start with the minimum useful intake
                  </h2>
                </div>
                <Stethoscope className="text-[#1d6b62]" size={28} />
              </div>

              <form className="grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm font-medium text-[#344643]">
                    Patient name
                    <input
                      className="h-11 rounded-lg border border-[#cbd8d5] bg-white px-3 outline-none transition focus:border-[#1d6b62]"
                      placeholder="Full name"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-medium text-[#344643]">
                    WhatsApp number
                    <input
                      className="h-11 rounded-lg border border-[#cbd8d5] bg-white px-3 outline-none transition focus:border-[#1d6b62]"
                      placeholder="+91"
                    />
                  </label>
                </div>

                <label className="grid gap-2 text-sm font-medium text-[#344643]">
                  Specialty
                  <select
                    defaultValue=""
                    className="h-11 rounded-lg border border-[#cbd8d5] bg-white px-3 outline-none transition focus:border-[#1d6b62]"
                  >
                    <option value="" disabled>
                      Select a specialty
                    </option>
                    {specialties.map((specialty) => (
                      <option key={specialty}>{specialty}</option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-2 text-sm font-medium text-[#344643]">
                  What decision do you need help with?
                  <textarea
                    className="min-h-28 rounded-lg border border-[#cbd8d5] bg-white px-3 py-3 outline-none transition focus:border-[#1d6b62]"
                    placeholder="Briefly describe the diagnosis, suggested treatment, reports available, and urgency."
                  />
                </label>

                <div className="rounded-lg border border-[#d8c37a] bg-white p-4 text-sm leading-6 text-[#526260]">
                  This prototype is not connected to a database yet. For the
                  pilot, the fastest production path is to submit the form into
                  the operator console and immediately open WhatsApp with the
                  patient.
                </div>

                <a
                  href={whatsappHref}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#12363c] px-5 text-sm font-semibold text-white transition hover:bg-[#0d2c31]"
                >
                  Continue on WhatsApp
                  <MessageCircle size={17} aria-hidden="true" />
                </a>
              </form>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-b border-[#dfe6df]">
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
            <div className="mb-8 max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#8f2f38]">
                Recommended MVP
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-[#12363c]">
                Concierge-led automation before a full patient portal.
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-4">
              {[
                {
                  icon: FileText,
                  title: "Capture the case",
                  text: "Patient submits basic details, concern, reports checklist, and consent.",
                },
                {
                  icon: MessageCircle,
                  title: "Qualify on WhatsApp",
                  text: "Agent collects missing context and matches the right doctor.",
                },
                {
                  icon: CreditCard,
                  title: "Collect payment",
                  text: "Static Razorpay link now; generated links and webhooks later.",
                },
                {
                  icon: Video,
                  title: "Schedule Zoom",
                  text: "Manual link in the pilot; API-generated meeting once slots stabilize.",
                },
              ].map((item) => (
                <article
                  key={item.title}
                  className="rounded-lg border border-[#dfe6df] bg-white p-5"
                >
                  <item.icon className="mb-5 text-[#1d6b62]" size={24} />
                  <h3 className="text-lg font-semibold text-[#12363c]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-[#526260]">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#8f2f38]">
                Build philosophy
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-[#12363c]">
                Optimize for learning, not completeness.
              </h2>
              <p className="mt-4 text-base leading-7 text-[#526260]">
                You have early demand from real consultations, but not enough
                volume to justify a heavy patient account system yet. The first
                platform should make the current workflow repeatable,
                measurable, and less dependent on memory.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {mvpPrinciples.map((principle) => (
                <div
                  key={principle}
                  className="flex items-center gap-3 rounded-lg border border-[#dfe6df] bg-[#f7f8f6] p-4 text-sm font-semibold text-[#344643]"
                >
                  <CalendarCheck
                    className="shrink-0 text-[#a9353f]"
                    size={18}
                    aria-hidden="true"
                  />
                  {principle}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#dfe6df] bg-[#12363c] px-5 py-8 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold">Top Docs pilot platform</p>
          <p className="max-w-2xl text-white/75">
            Not for emergencies. Teleconsultations must be delivered by
            eligible registered medical practitioners under applicable Indian
            telemedicine rules and patient consent.
          </p>
        </div>
      </footer>
    </div>
  );
}
