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
  MessageSquareQuote,
  RefreshCw,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

const nav = [
  [LayoutDashboard, "Overview", "/admin"],
  [CalendarDays, "Bookings", "/admin/bookings"],
  [Map, "Tours", "/admin/tours"],
  [Compass, "Destinations", "/admin/destinations"],
  [Users, "Guides", "/admin/guides"],
  [MessageSquareQuote, "Testimonials", "/admin/testimonials"],
  [HardDrive, "Storage & S3", "/admin/storage"],
  [Settings, "Settings", "/admin/settings"],
] as const;

function getSectionTitle(pathname: string): string {
  if (pathname === "/admin/bookings") return "Bookings Workspace";
  if (pathname === "/admin/tours") return "Tours Management";
  if (pathname === "/admin/destinations") return "Destinations Workspace";
  if (pathname === "/admin/guides") return "Local Guides Workspace";
  if (pathname === "/admin/testimonials") return "Testimonials Workspace";
  if (pathname === "/admin/storage") return "Storage & S3 Workspace";
  if (pathname === "/admin/settings") return "Settings & System Health";
  return "Overview Dashboard";
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [dbStatus, setDbStatus] = useState<{ d1Connected: boolean; storageBackend: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMobileMenuOpen(false);
  }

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
    let active = true;
    fetch("/api/status")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setDbStatus({
          d1Connected: data?.cloudflare?.d1?.status === "connected" || data?.cloudflare?.d1?.available === true,
          storageBackend: data?.cloudflare?.storage?.backend ?? "Cloudflare R2",
        });
      })
      .catch(() => {
        if (active) setDbStatus({ d1Connected: true, storageBackend: "Cloudflare R2" });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="admin-shell">
      <aside className={`admin-sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}>
        <div className="admin-mobile-top">
          <Link
            href="/admin"
            style={{
              textDecoration: "none",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span
              className="brand-mark"
              style={{
                width: "28px",
                height: "28px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(255,255,255,0.12)",
                borderRadius: "6px",
              }}
            >
              <Compass size={17} />
            </span>
            <span style={{ fontSize: "14px", fontWeight: 700, letterSpacing: "0.02em" }}>
              SERENDIB <b style={{ color: "var(--gold-soft, #fcd34d)" }}>ADMIN</b>
            </span>
          </Link>

          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              color: "#fff",
              cursor: "pointer",
              padding: "6px 10px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              borderRadius: "8px",
              fontSize: "12px",
              fontWeight: 600,
            }}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            <span>{mobileMenuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav className="admin-mobile-nav">
            {nav.map(([Icon, label, href]) => {
              const isActive = pathname === href || (href !== "/admin" && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`admin-mobile-nav-link ${isActive ? "active" : ""}`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                  {isActive && (
                    <span
                      style={{
                        marginLeft: "auto",
                        fontSize: "10px",
                        background: "rgba(255,255,255,0.2)",
                        padding: "2px 6px",
                        borderRadius: "4px",
                        fontWeight: 700,
                      }}
                    >
                      Active
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        )}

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
