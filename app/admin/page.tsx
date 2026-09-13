"use client";

import Link from "@/components/ui/link";
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  Cloud,
  Compass,
  Database,
  ExternalLink,
  FileText,
  FolderUp,
  HardDrive,
  LayoutDashboard,
  Map,
  Menu,
  MessageSquare,
  Plus,
  RefreshCw,
  Settings,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { bookings as mockBookings, guides, tours } from "@/lib/data";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";

const nav = [
  [LayoutDashboard, "Overview"],
  [CalendarDays, "Bookings"],
  [HardDrive, "Storage & S3"],
  [Map, "Tours"],
  [Users, "Guides"],
  [Star, "Reviews"],
  [FileText, "Content"],
  [MessageSquare, "Messages"],
  [BarChart3, "Reports"],
  [Settings, "Settings"],
] as const;

type Row = { a: string; b: string; c: string; d: string; e: string };

type BookingItem = {
  id: number | string;
  reference: string;
  guest: string;
  tour: string;
  date: string;
  value: string;
  status: string;
  email?: string;
  country?: string;
};

function statusClass(status: string) {
  if (status === "Confirmed" || status === "Published") return "confirmed";
  if (status.toLowerCase().includes("pending") || status === "Draft" || status === "Reviewing") return "pending";
  return "";
}

export default function Admin() {
  const [active, setActive] = useState("Overview");
  const [liveBookings, setLiveBookings] = useState<BookingItem[]>([]);
  const [dbStatus, setDbStatus] = useState<{ d1Connected: boolean; storageBackend: string; bookingCount: number } | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      // Load bookings
      const bookingRes = await fetch("/api/bookings");
      const bookingData = await bookingRes.json();
      if (Array.isArray(bookingData.bookings)) {
        const mapped: BookingItem[] = bookingData.bookings.map((b: any) => ({
          id: b.id ?? b.reference,
          reference: b.reference ?? b.id,
          guest: b.firstName ? `${b.firstName} ${b.lastName}` : (b.guest ?? "Guest"),
          tour: b.tourTitle ?? b.tour ?? "Custom Journey",
          date: b.startDate ?? b.date ?? "Oct 2026",
          value: b.totalPrice ? `$${b.totalPrice.toLocaleString()}` : (b.value ?? "$1,000"),
          status: b.status ?? "New request",
          email: b.email,
          country: b.country,
        }));
        setLiveBookings(mapped);
      }

      // Load status
      const statusRes = await fetch("/api/status");
      const statusData = await statusRes.json();
      setDbStatus({
        d1Connected: statusData?.cloudflare?.d1?.status === "connected" || statusData?.cloudflare?.d1?.available === true,
        storageBackend: statusData?.cloudflare?.storage?.backend ?? "local",
        bookingCount: statusData?.cloudflare?.d1?.bookingCount ?? 0,
      });
    } catch (e) {
      console.warn("Failed to load live data, using fallbacks:", e);
      setLiveBookings(
        mockBookings.map((b) => ({
          id: b.id,
          reference: b.id,
          guest: b.guest,
          tour: b.tour,
          date: b.date,
          value: b.value,
          status: b.status,
        }))
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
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
          {nav.map(([Icon, label]) => (
            <button key={label} className={active === label ? "active" : ""} onClick={() => setActive(label)}>
              <Icon size={17} />
              {label}
            </button>
          ))}
        </nav>
      </aside>
      <section className="admin-main">
        <header className="admin-top">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <p className="kicker">Cloudflare Workers Platform</p>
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
            <h1>{active}</h1>
          </div>
          <div className="admin-user">
            <button
              onClick={loadData}
              title="Refresh database"
              style={{ background: "none", border: "none", cursor: "pointer", marginRight: "8px", display: "flex", alignItems: "center", color: "inherit" }}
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
        {active === "Overview" ? (
          <Dashboard setActive={setActive} bookings={liveBookings} />
        ) : active === "Storage & S3" ? (
          <StorageModule backend={dbStatus?.storageBackend || "local"} />
        ) : (
          <Module title={active} bookings={liveBookings} />
        )}
      </section>
    </main>
  );
}

function Dashboard({ setActive, bookings }: { setActive: (v: string) => void; bookings: BookingItem[] }) {
  const [page, setPage] = useState(1);
  const pageItems = paginate(bookings, page, PAGE_SIZES.adminOverview);

  return (
    <>
      <div className="stat-grid">
        <div className="stat-card">
          <span>Active Bookings (D1)</span>
          <b>{bookings.length}</b>
          <small>Live from Cloudflare D1</small>
        </div>
        <div className="stat-card">
          <span>Confirmed value</span>
          <b>$18.4k</b>
          <small>+12% this month</small>
        </div>
        <div className="stat-card">
          <span>Departing soon</span>
          <b>7</b>
          <small>Next 14 days</small>
        </div>
        <div className="stat-card">
          <span>Guide coverage</span>
          <b>92%</b>
          <small>2 assignments needed</small>
        </div>
      </div>
      <div className="admin-grid">
        <div className="admin-card">
          <div className="results-head">
            <h2>Recent booking requests</h2>
            <button className="filter-pill" onClick={() => setActive("Bookings")}>
              View all
            </button>
          </div>
          <table className="booking-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Traveller</th>
                <th>Journey</th>
                <th>Start</th>
                <th>Value</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((b) => (
                <tr key={b.reference}>
                  <td>
                    <b>{b.reference}</b>
                  </td>
                  <td>{b.guest}</td>
                  <td>{b.tour}</td>
                  <td>{b.date}</td>
                  <td>{b.value}</td>
                  <td>
                    <span className={`status ${statusClass(b.status)}`}>{b.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ListPagination
            page={page}
            totalItems={bookings.length}
            pageSize={PAGE_SIZES.adminOverview}
            onPageChange={setPage}
            label="bookings"
          />
        </div>
        <div className="admin-card">
          <div className="results-head">
            <h2>Needs attention</h2>
            <span>4 tasks</span>
          </div>
          <ul className="task-list">
            <li>
              <span>1</span>
              <div>
                <b>Assign a guide</b>
                <br />
                <small>SJ-1084 · 18 Oct</small>
              </div>
            </li>
            <li>
              <span>2</span>
              <div>
                <b>Confirm Ella hotel</b>
                <br />
                <small>SJ-1079 · 05 Nov</small>
              </div>
            </li>
            <li>
              <span>3</span>
              <div>
                <b>Payment reminder</b>
                <br />
                <small>SJ-1068 · 11 Dec</small>
              </div>
            </li>
            <li>
              <span>4</span>
              <div>
                <b>Approve new review</b>
                <br />
                <small>Wild South Safari</small>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}

function StorageModule({ backend }: { backend: string }) {
  const [files, setFiles] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  async function loadFiles() {
    try {
      const res = await fetch("/api/upload");
      const data = await res.json();
      if (Array.isArray(data.files)) {
        setFiles(data.files);
      }
    } catch (e) {
      console.warn("Failed to list files:", e);
    }
  }

  useEffect(() => {
    loadFiles();
  }, []);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadStatus("Uploading to S3 / Cloudflare R2...");
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.file) {
        setUploadStatus(`Successfully stored: ${data.file.filename} (${(data.file.size / 1024).toFixed(1)} KB)`);
        loadFiles();
      } else {
        setUploadStatus(`Error: ${data.error || "Upload failed"}`);
      }
    } catch (err) {
      setUploadStatus(`Error: ${err instanceof Error ? err.message : "Upload error"}`);
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDelete(key: string) {
    if (!confirm(`Delete object "${key}" from storage?`)) return;
    try {
      const res = await fetch(`/api/files/${encodeURIComponent(key)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        loadFiles();
      }
    } catch (e) {
      console.error("Delete failed:", e);
    }
  }

  return (
    <div className="admin-card">
      <div className="results-head">
        <div>
          <h2>Cloudflare R2 & S3 Object Storage</h2>
          <span>
            Active Backend: <b>{backend}</b> · {files.length} objects stored
          </span>
        </div>
        <label className="button button-dark" style={{ cursor: isUploading ? "wait" : "pointer" }}>
          <FolderUp size={16} /> {isUploading ? "Uploading..." : "Upload to Bucket"}
          <input
            type="file"
            onChange={handleFileUpload}
            disabled={isUploading}
            style={{ display: "none" }}
          />
        </label>
      </div>

      {uploadStatus && (
        <div
          style={{
            margin: "1rem 0",
            padding: "0.75rem 1rem",
            borderRadius: "8px",
            background: uploadStatus.startsWith("Error") ? "rgba(239, 68, 68, 0.1)" : "rgba(16, 185, 129, 0.1)",
            color: uploadStatus.startsWith("Error") ? "#dc2626" : "#059669",
            fontSize: "14px",
            fontWeight: 500,
          }}
        >
          {uploadStatus}
        </div>
      )}

      <table className="booking-table" style={{ marginTop: "1rem" }}>
        <thead>
          <tr>
            <th>Filename</th>
            <th>Storage Key</th>
            <th>Size</th>
            <th>Type</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {files.length === 0 ? (
            <tr>
              <td colSpan={5} style={{ textAlign: "center", padding: "2rem", color: "#666" }}>
                No files uploaded yet. Click <b>Upload to Bucket</b> above to test S3 / Cloudflare R2 storage.
              </td>
            </tr>
          ) : (
            files.map((f) => (
              <tr key={f.key}>
                <td>
                  <b>{f.filename}</b>
                </td>
                <td>
                  <code style={{ fontSize: "12px", background: "rgba(0,0,0,0.05)", padding: "2px 4px", borderRadius: "4px" }}>
                    {f.key}
                  </code>
                </td>
                <td>{(f.size / 1024).toFixed(1)} KB</td>
                <td>{f.contentType}</td>
                <td>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <a
                      href={f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="button button-outline"
                      style={{ padding: "4px 8px", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <ExternalLink size={13} /> View
                    </a>
                    <button
                      onClick={() => handleDelete(f.key)}
                      className="button button-outline"
                      style={{ padding: "4px 8px", fontSize: "12px", color: "#dc2626", borderColor: "rgba(220, 38, 38, 0.2)" }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function Module({ title, bookings }: { title: string; bookings: BookingItem[] }) {
  const [page, setPage] = useState(1);

  const rows: Row[] = useMemo(() => {
    if (title === "Tours") {
      return tours.map((t, i) => ({
        a: t.title,
        b: t.destination,
        c: `${t.duration} days`,
        d: `$${t.price}`,
        e: i < 8 ? "Published" : "Draft",
      }));
    }
    if (title === "Guides") {
      return guides.map((g) => ({
        a: g.name,
        b: `${g.role} · ${g.base}`,
        c: `${g.years} yrs experience`,
        d: `${g.rating} (${g.reviews} reviews)`,
        e: "Confirmed",
      }));
    }
    if (title === "Bookings") {
      return bookings.map((b) => ({
        a: b.reference,
        b: b.guest,
        c: b.date,
        d: b.value,
        e: b.status,
      }));
    }
    return bookings.map((b) => ({
      a: b.reference,
      b: `${title} · ${b.guest}`,
      c: b.date,
      d: b.value,
      e: b.status,
    }));
  }, [title, bookings]);

  useEffect(() => {
    setPage(1);
  }, [title]);

  const pageRows = paginate(rows, page, PAGE_SIZES.adminTable);

  return (
    <div className="admin-card">
      <div className="results-head">
        <div>
          <h2>{title} workspace</h2>
          <span>
            {rows.length} records · page {page}
          </span>
        </div>
        <button className="button button-dark">
          <Plus size={16} /> Add new
        </button>
      </div>
      <table className="booking-table">
        <thead>
          <tr>
            <th>Name / reference</th>
            <th>Details</th>
            <th>Date / duration</th>
            <th>Value</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {pageRows.map((r, i) => (
            <tr key={`${r.a}-${i}`}>
              <td>
                <b>{r.a}</b>
              </td>
              <td>{r.b}</td>
              <td>{r.c}</td>
              <td>{r.d}</td>
              <td>
                <span className={`status ${statusClass(r.e)}`}>{r.e}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ListPagination
        page={page}
        totalItems={rows.length}
        pageSize={PAGE_SIZES.adminTable}
        onPageChange={setPage}
        label="records"
      />
      <div className="empty-state" style={{ marginTop: "1.5rem", padding: "2rem" }}>
        <BookOpen />
        <p>Connected to Cloudflare D1. Select a record to view details.</p>
      </div>
    </div>
  );
}
