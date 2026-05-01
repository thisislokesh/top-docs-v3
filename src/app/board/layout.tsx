import type { Metadata } from "next";
import { SidebarShell } from "./_components/SidebarShell";

export const metadata: Metadata = {
  title: "Top Docs — Operations Console",
  description: "Operator workflow console for Top Docs concierge consultations.",
};

export default function BoardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#172321]">
      <SidebarShell>{children}</SidebarShell>
    </div>
  );
}
