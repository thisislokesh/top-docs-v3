import Link from "next/link";
import {
  Bell,
  CalendarDays,
  FileText,
  Home,
  Inbox,
  Settings,
} from "lucide-react";

const navItems = [
  { href: "/ops", label: "Leads", icon: Inbox },
  { href: "/ops/availability", label: "Availability", icon: CalendarDays },
  { href: "/ops/templates", label: "Templates", icon: FileText },
  { href: "/ops/reports", label: "Reports", icon: Bell },
  { href: "/ops/settings", label: "Settings", icon: Settings },
];

export default function OpsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#172321]">
      <div className="grid min-h-screen lg:grid-cols-[248px_1fr]">
        <aside className="border-b border-[#dfe6df] bg-[#12363c] text-white lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-4 px-5 py-4 lg:block lg:px-6 lg:py-6">
            <div>
              <p className="text-xl font-semibold tracking-tight">Top Docs</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-white/60">
                Ops Interface
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-white/20 px-3 text-sm font-semibold text-white transition hover:bg-white/10 lg:mt-6"
            >
              <Home size={15} aria-hidden="true" />
              Site
            </Link>
          </div>

          <nav className="flex gap-2 overflow-x-auto px-5 pb-4 lg:grid lg:px-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-white/78 transition hover:bg-white/10 hover:text-white"
              >
                <item.icon size={17} aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">
          <header className="border-b border-[#dfe6df] bg-white">
            <div className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between lg:px-8">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#8f2f38]">
                  Human-led concierge
                </p>
                <h1 className="mt-1 text-2xl font-semibold text-[#12363c]">
                  Patient request operations
                </h1>
              </div>
              <div className="rounded-lg border border-[#d8c37a] bg-[#fff9df] px-3 py-2 text-sm font-semibold text-[#6c4b00]">
                Email alerts active - WhatsApp API deferred
              </div>
            </div>
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}
