import type { Metadata } from "next";
import { AgentShell } from "@/components/agent-shell";

export const metadata: Metadata = {
  title: "Travel Agent Portal | Serendib Journeys B2B",
  description: "Dedicated B2B dashboard for verified travel agents, tour operators, and concierge partners.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AgentLayout({ children }: { children: React.ReactNode }) {
  return <AgentShell>{children}</AgentShell>;
}
