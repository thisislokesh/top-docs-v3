import { Eye, Save } from "lucide-react";
import { leads, messageTemplates, renderTemplate } from "@/lib/ops-data";

export default function TemplatesPage() {
  const previewLead = leads[0];

  return (
    <main className="px-5 py-6 lg:px-8">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#8f2f38]">
          Conversation scripts
        </p>
        <h1 className="mt-1 text-3xl font-semibold text-[#12363c]">
          Message templates
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#526260]">
          These are manual WhatsApp scripts for v1. The agent can copy the
          message or open WhatsApp Web, then mark the action complete in Ops.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <section className="border border-[#dfe6df] bg-white">
          <div className="border-b border-[#dfe6df] px-5 py-4">
            <h2 className="text-xl font-semibold text-[#12363c]">
              Template library
            </h2>
          </div>
          <div className="divide-y divide-[#edf1ed]">
            {messageTemplates.map((template) => (
              <article key={template.id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-[#12363c]">
                      {template.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#526260]">
                      Used at stage: {template.stage}
                    </p>
                  </div>
                  <span className="rounded-lg bg-[#f7f8f6] px-2 py-1 text-xs font-semibold text-[#526260]">
                    {template.updatedAt}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="border border-[#dfe6df] bg-white">
          <div className="border-b border-[#dfe6df] px-5 py-4">
            <h2 className="text-xl font-semibold text-[#12363c]">
              Preview editor
            </h2>
            <p className="mt-1 text-sm text-[#526260]">
              Showing sample rendered messages for {previewLead.patientName}.
            </p>
          </div>
          <div className="grid gap-4 p-5">
            {messageTemplates.slice(0, 3).map((template) => (
              <article
                key={template.id}
                className="border border-[#dfe6df] bg-[#f7f8f6] p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-[#12363c]">
                    {template.name}
                  </h3>
                  <div className="flex gap-2">
                    <button className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-[#b9c8c5] bg-white px-2.5 text-xs font-semibold text-[#12363c]">
                      <Eye size={13} aria-hidden="true" />
                      Preview
                    </button>
                    <button className="inline-flex h-8 items-center justify-center gap-1 rounded-lg bg-[#12363c] px-2.5 text-xs font-semibold text-white">
                      <Save size={13} aria-hidden="true" />
                      Save
                    </button>
                  </div>
                </div>
                <textarea
                  readOnly
                  value={renderTemplate(template, previewLead)}
                  className="min-h-28 w-full rounded-lg border border-[#cbd8d5] bg-white px-3 py-3 text-sm leading-6 text-[#344643] outline-none"
                />
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
