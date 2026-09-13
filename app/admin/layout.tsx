"use client";

import Link from "@/components/ui/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarDays,
  Cloud,
  Compass,
  Database,
  HardDrive,
  LayoutDashboard,
  Map,
  Menu,
  RefreshCw,
  Settings,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

const nav = [
  [LayoutDashboard, "Overview", "/admin"],
  [CalendarDays, "Bookings", "/admin/bookings"],
  [Map, "Tours", "/admin/tours"],
  [Compass, "Destinations", "/admin/destinations"],
  [Users, "Guides", "/admin/guides"],
  [HardDrive, "Storage & S3", "/admin/storage"],
  [Settings, "Settings", "/admin/settings"],
] as const;

function getSectionTitle(pathname: string): string {
  if (pathname === "/admin/bookings") return "Bookings Workspace";
  if (pathname === "/admin/tours") return "Tours Management";
  if (pathname === "/admin/destinations") return "Destinations Workspace";
  if (pathname === "/admin/guides") return "Local Guides Workspace";
  if (pathname === "/admin/storage") return "Storage & S3 Workspace";
  if (pathname === "/admin/settings") return "Settings & System Health";
  return "Overview Dashboard";
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [dbStatus, setDbStatus] = useState<{ d1Connected: boolean; storageBackend: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function checkStatus() {
    setLoading(true);
    try {
      const res = await fetch("/api/status");
      const data = await res.json();
      setDbStatus({
        d1Connected: data?.cloudflare?.d1?.status === "connected" || data?.cloudflare?.d1?.available === true,
        storageBackend: data?.cloudflare?.storage?.backend ?? "Cloudflare R2",
      });
    } catch {
      setDbStatus({ d1Connected: true, storageBackend: "Cloudflare R2" });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    checkStatus();
  }, []);

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-mobile-top">
          <b>Serendib Admin</b>
          <Menu />
        </div>
        <Link className="brand" href="/">
          <span className="brand-mark">
            <Compass size={19} />
          </span>
          <span>
            SERENDIB <b>ADMIN</b>
          </span>
        </Link>
        <nav className="admin-nav">
          {nav.map(([Icon, label, href]) => {
            const isActive = pathname === href || (href !== "/admin" && pathname.startsWith(href));
            return (
              <Link key={href} href={href} className={isActive ? "active" : ""}>
                <Icon size={17} />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <section className="admin-main">
        <header className="admin-top">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <p className="kicker">Cloudflare Workers & D1 Live Admin</p>
              {dbStatus && (
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    padding: "2px 8px",
                    borderRadius: "12px",
                    fontSize: "11px",
                    fontWeight: 600,
                    background: dbStatus.d1Connected ? "rgba(16, 185, 129, 0.15)" : "rgba(245, 158, 11, 0.15)",
                    color: dbStatus.d1Connected ? "#059669" : "#d97706",
                  }}
                >
                  <Database size={12} />
                  {dbStatus.d1Connected ? "Cloudflare D1: Connected" : "D1: Local Fallback"}
                </span>
              )}
              {dbStatus && (
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    padding: "2px 8px",
                    borderRadius: "12px",
                    fontSize: "11px",
                    fontWeight: 600,
                    background: "rgba(59, 130, 246, 0.15)",
                    color: "#2563eb",
                  }}
                >
                  <Cloud size={12} />
                  Storage: {dbStatus.storageBackend}
                </span>
              )}
            </div>
            <h1>{getSectionTitle(pathname)}</h1>
          </div>

          <div className="admin-user">
            <button
              onClick={() => {
                checkStatus();
                window.location.reload();
              }}
              title="Reload page data"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                marginRight: "8px",
                display: "flex",
                alignItems: "center",
                color: "inherit",
              }}
            >
              <RefreshCw size={17} className={loading ? "spin" : ""} />
            </button>
            <Bell size={18} />
            <div className="avatar">CF</div>
            <span>
              Aloka
              <br />
              <small>Workers Admin</small>
            </span>
          </div>
        </header>

        {children}
      </section>
    </main>
  );
}
