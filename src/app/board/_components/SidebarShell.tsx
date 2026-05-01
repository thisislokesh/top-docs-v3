"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/board", label: "Dashboard", desc: "Operations kanban" },
  { href: "/board/doctors", label: "Doctors", desc: "Master repository" },
  { href: "/board/patients", label: "Patients", desc: "Served records" },
];

export function SidebarShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-screen">
      <aside className="w-[260px] shrink-0 sidebar-texture text-[#e7e0d0] flex flex-col">
        <div className="px-6 pt-7 pb-6 border-b border-white/5">
          <div className="flex items-center gap-2">
            <span
              aria-hidden
              className="w-2 h-2 rounded-full"
              style={{ background: "#c87a4c" }}
            />
            <span className="label-mono" style={{ color: "#9caea9" }}>
              Top Docs
            </span>
          </div>
          <h1
            className="font-display mt-2 text-[26px] leading-[1] text-white"
            style={{ fontStyle: "italic", fontWeight: 400 }}
          >
            Admin Console
          </h1>
          <p className="mt-2 text-[12px] text-[#9caea9] leading-snug">
            Concierge operations for second-opinion consultations.
          </p>
        </div>

        <nav className="flex-1 px-4 py-5 space-y-0.5">
          {NAV.map((item) => {
            const active =
              item.href === "/board"
                ? pathname === "/board"
                : pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group block rounded-md px-3 py-2.5 transition relative ${
                  active
                    ? "bg-white/[0.06] text-white"
                    : "text-[#bcc6c2] hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                {active ? (
                  <span
                    aria-hidden
                    className="absolute left-0 top-2 bottom-2 w-[2px] rounded-r"
                    style={{ background: "#c87a4c" }}
                  />
                ) : null}
                <div className="flex items-baseline gap-2">
                  <span className="text-[14px] font-medium">{item.label}</span>
                </div>
                <div className="text-[11px] opacity-70 mt-0.5">{item.desc}</div>
              </Link>
            );
          })}
        </nav>

        <div className="px-6 py-4 border-t border-white/5">
          <div className="label-mono" style={{ color: "#9caea9" }}>Status</div>
          <div className="mt-1 text-[12px] text-[#bcc6c2] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3a7a5e]" />
            Prototype · v1
          </div>
        </div>
      </aside>
      <div className="flex-1 min-w-0 flex flex-col bg-[var(--color-bg)]">{children}</div>
    </div>
  );
}
