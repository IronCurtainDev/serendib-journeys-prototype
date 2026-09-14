import type { Metadata } from "next";
import { AdminShell } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin Workspace | Serendib Journeys",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <head>
        <meta name="robots" content="noindex, nofollow, noarchive" />
      </head>
      <AdminShell>{children}</AdminShell>
    </>
  );
}
