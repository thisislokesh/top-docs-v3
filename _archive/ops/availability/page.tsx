import { CalendarPlus, Lock, RotateCcw } from "lucide-react";
import { doctorSlots } from "@/lib/ops-data";

export default function AvailabilityPage() {
  return (
    <main className="px-5 py-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#8f2f38]">
            Doctor supply
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-[#12363c]">
            Availability
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#526260]">
            V1 uses a controlled slot list. Calendar sync can come after the
            team understands real demand and cancellation patterns.
          </p>
        </div>
        <button className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#12363c] px-4 text-sm font-semibold text-white">
          <CalendarPlus size={16} aria-hidden="true" />
          Add slot
        </button>
      </div>

      <section className="border border-[#dfe6df] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#dfe6df] bg-[#f7f8f6] text-[#526260]">
                <th className="px-5 py-3 font-semibold">Doctor / panel</th>
                <th className="px-4 py-3 font-semibold">Specialty</th>
                <th className="px-4 py-3 font-semibold">Credential</th>
                <th className="px-4 py-3 font-semibold">Slot</th>
                <th className="px-4 py-3 font-semibold">Fee</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {doctorSlots.map((slot) => (
                <tr
                  key={slot.id}
                  className="border-b border-[#edf1ed] align-top"
                >
                  <td className="px-5 py-4 font-semibold text-[#12363c]">
                    {slot.doctor}
                  </td>
                  <td className="px-4 py-4 text-[#344643]">
                    {slot.specialty}
                  </td>
                  <td className="max-w-[300px] px-4 py-4 leading-6 text-[#526260]">
                    {slot.credential}
                  </td>
                  <td className="px-4 py-4 text-[#344643]">
                    {slot.availability}
                  </td>
                  <td className="px-4 py-4 font-semibold text-[#8f2f38]">
                    {slot.fee}
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-lg bg-[#f7f8f6] px-2.5 py-1 text-xs font-semibold text-[#344643]">
                      {slot.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-[#b9c8c5] px-3 text-xs font-semibold text-[#12363c]">
                        <Lock size={14} aria-hidden="true" />
                        Hold
                      </button>
                      <button className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-[#b9c8c5] px-3 text-xs font-semibold text-[#12363c]">
                        <RotateCcw size={14} aria-hidden="true" />
                        Release
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
