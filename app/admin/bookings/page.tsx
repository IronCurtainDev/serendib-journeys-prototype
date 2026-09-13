"use client";

import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";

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
  if (status === "Confirmed" || status === "Published" || status === "Active") return "confirmed";
  if (status.toLowerCase().includes("pending") || status === "Draft" || status === "Reviewing") return "pending";
  if (status.toLowerCase().includes("deleted") || status.toLowerCase().includes("archived")) return "archived";
  return "";
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function notify(message: string, type: "success" | "error" = "success") {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4500);
  }

  async function loadBookings() {
    setLoading(true);
    try {
      const res = await fetch("/api/bookings");
      const data = await res.json();
      if (Array.isArray(data.bookings)) {
        setBookings(
          data.bookings.map((b: any) => ({
            id: b.id ?? b.reference,
            reference: b.reference ?? b.id,
            guest: b.firstName ? `${b.firstName} ${b.lastName}` : (b.guest ?? "Guest"),
            tour: b.tourTitle ?? b.tour ?? "Custom Journey",
            date: b.startDate ?? b.date ?? "Oct 2026",
            value: b.totalPrice ? `$${b.totalPrice.toLocaleString()}` : (b.value ?? "$1,000"),
            status: b.status ?? "New request",
            email: b.email,
            country: b.country,
          }))
        );
      }
    } catch {
      notify("Failed to load bookings from Cloudflare D1", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  const filtered = useMemo(() => {
    return bookings.filter(
      (b) =>
        b.reference.toLowerCase().includes(search.toLowerCase()) ||
        b.guest.toLowerCase().includes(search.toLowerCase()) ||
        b.tour.toLowerCase().includes(search.toLowerCase()) ||
        (b.email && b.email.toLowerCase().includes(search.toLowerCase()))
    );
  }, [bookings, search]);

  const paged = paginate(filtered, page, PAGE_SIZES.adminTable);

  async function updateStatus(id: number | string, newStatus: string) {
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        notify(`Booking updated to "${newStatus}" in D1`);
        await loadBookings();
      } else {
        notify("Failed to update status", "error");
      }
    } catch {
      notify("Network error updating booking", "error");
    }
  }

  return (
    <div className="admin-card">
      {notification && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0.75rem 1rem",
            borderRadius: "8px",
            marginBottom: "1.25rem",
            background: notification.type === "success" ? "#ecfdf5" : "#fef2f2",
            border: `1px solid ${notification.type === "success" ? "#a7f3d0" : "#fecaca"}`,
            color: notification.type === "success" ? "#065f46" : "#991b1b",
            fontSize: "14px",
            fontWeight: 500,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {notification.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{notification.message}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", padding: 0 }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="results-head">
        <div>
          <h2>Client Enquiries & Bookings (Route: /admin/bookings)</h2>
          <span>{bookings.length} enquiries recorded directly in Cloudflare D1</span>
        </div>
        <button className="button button-outline" onClick={loadBookings}>
          <RefreshCw size={14} className={loading ? "spin" : ""} /> Refresh
        </button>
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search-input">
          <Search size={15} color="#9ca3af" />
          <input
            type="text"
            placeholder="Search by reference, traveller, email, or tour..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      <table className="booking-table">
        <thead>
          <tr>
            <th>Reference</th>
            <th>Traveller</th>
            <th>Contact</th>
            <th>Journey</th>
            <th>Start Date</th>
            <th>Value</th>
            <th>Status</th>
            <th style={{ textAlign: "right" }}>Update Status</th>
          </tr>
        </thead>
        <tbody>
          {paged.length === 0 ? (
            <tr>
              <td colSpan={8} style={{ textAlign: "center", padding: "2rem", color: "#6b7280" }}>
                {loading ? "Loading bookings from Cloudflare D1..." : "No bookings recorded yet."}
              </td>
            </tr>
          ) : (
            paged.map((b) => (
              <tr key={b.reference}>
                <td>
                  <b>{b.reference}</b>
                </td>
                <td>{b.guest}</td>
                <td>
                  <small>{b.email || "N/A"}</small>
                  {b.country && (
                    <small style={{ display: "block", color: "#6b7280" }}>
                      {b.country}
                    </small>
                  )}
                </td>
                <td>{b.tour}</td>
                <td>{b.date}</td>
                <td>{b.value}</td>
                <td>
                  <span className={`status ${statusClass(b.status)}`}>{b.status}</span>
                </td>
                <td style={{ textAlign: "right" }}>
                  <select
                    value={b.status}
                    onChange={(e) => updateStatus(b.id, e.target.value)}
                    style={{
                      fontSize: "12px",
                      padding: "4px 8px",
                      borderRadius: "6px",
                      border: "1px solid #d1d5db",
                    }}
                  >
                    <option value="New request">New request</option>
                    <option value="Reviewing">Reviewing</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Archived">Archived</option>
                  </select>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <ListPagination
        page={page}
        totalItems={filtered.length}
        pageSize={PAGE_SIZES.adminTable}
        onPageChange={setPage}
        label="bookings"
      />
    </div>
  );
}
