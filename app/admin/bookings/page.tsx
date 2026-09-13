"use client";

import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Edit3,
  FileText,
  HelpCircle,
  LayoutGrid,
  List,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Tag,
  User,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

/* ─── Types ─── */
type BookingItem = {
  id: number | string;
  reference: string;
  guest: string;
  tour: string;
  date: string; // e.g. "18 Oct 2026" or "2026-10-18"
  value: string;
  status: string;
  notes?: string;
  email?: string;
  phone?: string;
  country?: string;
  preferredLanguage?: string;
  travellers?: number;
  totalPrice?: number;
  createdAt?: string;
  updatedAt?: string;
};

type ViewMode = "month" | "list";

/* ─── Status Configurations ─── */
const STATUS_CONFIGS: Record<
  string,
  {
    bg: string;
    text: string;
    dot: string;
    border: string;
    icon: typeof CheckCircle2;
    description: string;
  }
> = {
  "New request": {
    bg: "#eff6ff",
    text: "#1d4ed8",
    dot: "#3b82f6",
    border: "#bfdbfe",
    icon: Clock,
    description: "Newly submitted reservation awaiting review",
  },
  Reviewing: {
    bg: "#fefce8",
    text: "#a16207",
    dot: "#eab308",
    border: "#fef08a",
    icon: Search,
    description: "Team is reviewing availability and custom preferences",
  },
  Confirmed: {
    bg: "#f0fdf4",
    text: "#15803d",
    dot: "#22c55e",
    border: "#bbf7d0",
    icon: CheckCircle2,
    description: "Dates locked, guide & itinerary finalized",
  },
  "Payment pending": {
    bg: "#fff7ed",
    text: "#c2410c",
    dot: "#f97316",
    border: "#fed7aa",
    icon: CreditCard,
    description: "Deposit or balance invoice issued, awaiting payment",
  },
  Cancelled: {
    bg: "#fef2f2",
    text: "#b91c1c",
    dot: "#ef4444",
    border: "#fecaca",
    icon: XCircle,
    description: "Booking cancelled or client did not proceed",
  },
};

const ALL_STATUS_KEYS = [
  "New request",
  "Reviewing",
  "Confirmed",
  "Payment pending",
  "Cancelled",
];

function statusStyle(status: string) {
  return (
    STATUS_CONFIGS[status] ?? {
      bg: "#f3f4f6",
      text: "#374151",
      dot: "#9ca3af",
      border: "#e5e7eb",
      icon: HelpCircle,
      description: "Booking status",
    }
  );
}

function parseDate(raw: string): Date | null {
  if (!raw) return null;
  const d = new Date(raw);
  if (!isNaN(d.getTime())) return d;
  return null;
}

function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

const QUICK_NOTE_PRESETS = [
  "Deposit received",
  "Confirmed with guest via email",
  "Client contacted via phone",
  "Itinerary proposal sent",
  "Guide & chauffeur assigned",
  "Hotel reservations locked",
  "Awaiting final balance payment",
  "Special dietary & room requests noted",
  "Cancelled per client request",
];

/* ─── Main Admin Bookings Page ─── */
export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewMode>("month");
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [editingBooking, setEditingBooking] = useState<BookingItem | null>(null);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  function notify(msg: string, type: "success" | "error" = "success") {
    setNotification({ type, message: msg });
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
            reference: b.reference ?? b.id ?? "SJ-0000",
            guest: b.firstName
              ? `${b.firstName} ${b.lastName}`
              : b.guest ?? "Guest",
            tour: b.tourTitle ?? b.tour ?? "Custom Journey",
            date: b.startDate ?? b.date ?? "",
            value: b.totalPrice
              ? `$${Number(b.totalPrice).toLocaleString()}`
              : b.value ?? "$0",
            status: b.status ?? "New request",
            notes: b.notes ?? "",
            email: b.email,
            phone: b.phone,
            country: b.country,
            preferredLanguage: b.preferredLanguage,
            travellers: b.adults ?? b.travellers ?? b.numberOfTravellers ?? 2,
            totalPrice: b.totalPrice,
            createdAt: b.createdAt,
            updatedAt: b.updatedAt,
          }))
        );
      }
    } catch {
      notify("Failed to load bookings from D1 database", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  // Update status & notes with optimistic UI
  async function handleSaveStatus(
    targetBooking: BookingItem,
    newStatus: string,
    newNotes: string
  ) {
    // 1. Optimistically update local state
    setBookings((prev) =>
      prev.map((b) =>
        b.reference === targetBooking.reference
          ? {
              ...b,
              status: newStatus,
              notes: newNotes,
              updatedAt: new Date().toISOString(),
            }
          : b
      )
    );

    // If modal was open for this booking, update it too
    if (editingBooking && editingBooking.reference === targetBooking.reference) {
      setEditingBooking(null);
    }

    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: targetBooking.reference,
          id: typeof targetBooking.id === "number" ? targetBooking.id : undefined,
          status: newStatus,
          notes: newNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to update booking status");
      }

      notify(
        `Booking ${targetBooking.reference} updated to "${newStatus}" with note.`
      );
    } catch (err: any) {
      notify(err.message || "Failed to save status to database", "error");
      // Re-fetch from server to restore accurate state
      loadBookings();
    }
  }

  // Map bookings by date string (YYYY-MM-DD)
  const bookingsByDate = useMemo(() => {
    const map: Record<string, BookingItem[]> = {};
    for (const b of bookings) {
      const d = parseDate(b.date);
      if (!d) continue;
      const key = isoDate(d);
      if (!map[key]) map[key] = [];
      map[key].push(b);
    }
    return map;
  }, [bookings]);

  const selectedDayBookings = useMemo(() => {
    if (!selectedDay) return [];
    return bookingsByDate[isoDate(selectedDay)] ?? [];
  }, [selectedDay, bookingsByDate]);

  const totalRevenue = bookings.reduce((sum, b) => {
    const n = parseFloat(b.value.replace(/[^0-9.]/g, ""));
    return sum + (isNaN(n) ? 0 : n);
  }, 0);

  const confirmedCount = bookings.filter((b) => b.status === "Confirmed").length;
  const pendingCount = bookings.filter(
    (b) =>
      b.status === "New request" ||
      b.status === "Reviewing" ||
      b.status === "Payment pending"
  ).length;

  return (
    <div className="admin-card" style={{ padding: "1.5rem" }}>
      {/* ─ Toast / Notification ─ */}
      {notification && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0.8rem 1.1rem",
            borderRadius: "10px",
            marginBottom: "1.2rem",
            background:
              notification.type === "success" ? "#ecfdf5" : "#fef2f2",
            border: `1px solid ${
              notification.type === "success" ? "#a7f3d0" : "#fecaca"
            }`,
            color: notification.type === "success" ? "#065f46" : "#991b1b",
            fontSize: "14px",
            fontWeight: 500,
            boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {notification.type === "success" ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "inherit",
              padding: "4px",
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ─ Header Bar ─ */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
          gap: "14px",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <h2 style={{ margin: "0 0 4px", fontSize: "1.3rem", fontWeight: 800 }}>
              Bookings & Departure Calendar
            </h2>
            <span
              style={{
                fontSize: "11px",
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: "99px",
                background: "#f3f4f6",
                color: "#4b5563",
              }}
            >
              Cloudflare D1 Live
            </span>
          </div>
          <div
            style={{
              display: "flex",
              gap: "18px",
              fontSize: "13px",
              color: "#6b7280",
              marginTop: "4px",
              flexWrap: "wrap",
            }}
          >
            <span>
              <b style={{ color: "#111827" }}>{bookings.length}</b> total journeys
            </span>
            <span>
              <b style={{ color: "#16a34a" }}>{confirmedCount}</b> confirmed
            </span>
            <span>
              <b style={{ color: "#ea580c" }}>{pendingCount}</b> in pipeline
            </span>
            <span>
              <b style={{ color: "#111827" }}>
                ${totalRevenue.toLocaleString()}
              </b>{" "}
              pipeline volume
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button
            className="button button-outline"
            onClick={loadBookings}
            title="Refresh bookings from D1"
            style={{ display: "flex", alignItems: "center", gap: "6px" }}
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <div
            style={{
              display: "flex",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              overflow: "hidden",
              background: "#fff",
            }}
          >
            <button
              onClick={() => setView("month")}
              style={{
                padding: "7px 16px",
                background: view === "month" ? "#1a1a1a" : "#fff",
                color: view === "month" ? "#fff" : "#374151",
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "13px",
                fontWeight: 600,
              }}
            >
              <LayoutGrid size={15} /> Month Calendar
            </button>
            <button
              onClick={() => setView("list")}
              style={{
                padding: "7px 16px",
                background: view === "list" ? "#1a1a1a" : "#fff",
                color: view === "list" ? "#fff" : "#374151",
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "13px",
                fontWeight: 600,
                borderLeft: "1px solid #e5e7eb",
              }}
            >
              <List size={15} /> List View
            </button>
          </div>
        </div>
      </div>

      {/* ─ Main Views ─ */}
      {view === "month" ? (
        <CalendarView
          currentDate={currentDate}
          setCurrentDate={setCurrentDate}
          bookingsByDate={bookingsByDate}
          selectedDay={selectedDay}
          setSelectedDay={setSelectedDay}
          selectedDayBookings={selectedDayBookings}
          onEditBooking={(b) => setEditingBooking(b)}
          loading={loading}
        />
      ) : (
        <ListView
          bookings={bookings}
          loading={loading}
          onEditBooking={(b) => setEditingBooking(b)}
        />
      )}

      {/* ─ Status & Note Update Modal ─ */}
      {editingBooking && (
        <StatusNoteModal
          booking={editingBooking}
          onClose={() => setEditingBooking(null)}
          onSave={handleSaveStatus}
        />
      )}
    </div>
  );
}

/* ─── Calendar Month View ─── */
function CalendarView({
  currentDate,
  setCurrentDate,
  bookingsByDate,
  selectedDay,
  setSelectedDay,
  selectedDayBookings,
  onEditBooking,
  loading,
}: {
  currentDate: Date;
  setCurrentDate: (d: Date) => void;
  bookingsByDate: Record<string, BookingItem[]>;
  selectedDay: Date | null;
  setSelectedDay: (d: Date | null) => void;
  selectedDayBookings: BookingItem[];
  onEditBooking: (b: BookingItem) => void;
  loading: boolean;
}) {
  const today = new Date();
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // Build 42-day (6-week) grid
  const cells: { date: Date; isCurrentMonth: boolean }[] = [];
  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({
      date: new Date(year, month - 1, daysInPrevMonth - i),
      isCurrentMonth: false,
    });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), isCurrentMonth: true });
  }
  while (cells.length < 42) {
    cells.push({
      date: new Date(
        year,
        month + 1,
        cells.length - daysInMonth - firstDay + 1
      ),
      isCurrentMonth: false,
    });
  }

  function prevMonth() {
    setCurrentDate(new Date(year, month - 1, 1));
  }
  function nextMonth() {
    setCurrentDate(new Date(year, month + 1, 1));
  }
  function goToday() {
    setCurrentDate(new Date());
    setSelectedDay(new Date());
  }

  return (
    <div style={{ display: "flex", gap: "20px", alignItems: "flex-start" }}>
      {/* Calendar grid */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Navigation Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "14px",
            background: "#f9fafb",
            padding: "8px 14px",
            borderRadius: "10px",
            border: "1px solid #f3f4f6",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              onClick={prevMonth}
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: "6px",
                padding: "6px 10px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
              }}
              title="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <h3
              style={{
                margin: 0,
                fontSize: "1.1rem",
                fontWeight: 800,
                minWidth: "170px",
                textAlign: "center",
                color: "#111827",
              }}
            >
              {MONTHS[month]} {year}
            </h3>
            <button
              onClick={nextMonth}
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: "6px",
                padding: "6px 10px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
              }}
              title="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <button
            onClick={goToday}
            style={{
              padding: "6px 16px",
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 700,
              color: "#374151",
            }}
          >
            Today
          </button>
        </div>

        {/* Day headers */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            marginBottom: "6px",
          }}
        >
          {DAYS.map((d) => (
            <div
              key={d}
              style={{
                textAlign: "center",
                fontSize: "11px",
                fontWeight: 800,
                color: "#9ca3af",
                padding: "6px 0",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              {d}
            </div>
          ))}
        </div>

        {/* Calendar Day Cells */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: "4px",
          }}
        >
          {cells.map(({ date, isCurrentMonth }, i) => {
            const key = isoDate(date);
            const dayBookings = bookingsByDate[key] ?? [];
            const isToday = sameDay(date, today);
            const isSelected = selectedDay
              ? sameDay(date, selectedDay)
              : false;
            const hasBookings = dayBookings.length > 0;
            const maxShow = 3;

            return (
              <div
                key={i}
                onClick={() => setSelectedDay(isSelected ? null : date)}
                style={{
                  minHeight: "95px",
                  padding: "6px",
                  borderRadius: "10px",
                  cursor: "pointer",
                  background: isSelected
                    ? "#111827"
                    : isToday
                    ? "#fffbeb"
                    : isCurrentMonth
                    ? "#fff"
                    : "#fafafa",
                  border: isSelected
                    ? "2px solid #111827"
                    : isToday
                    ? "2px solid #f59e0b"
                    : "1px solid #f0f0f0",
                  opacity: isCurrentMonth ? 1 : 0.45,
                  transition: "all 0.15s ease",
                  userSelect: "none",
                  display: "flex",
                  flexDirection: "column",
                  boxShadow: isSelected
                    ? "0 4px 12px rgba(0,0,0,0.15)"
                    : "none",
                }}
              >
                {/* Date header */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "5px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: isToday ? 800 : 600,
                      color: isSelected
                        ? "#fff"
                        : isToday
                        ? "#b45309"
                        : isCurrentMonth
                        ? "#1f2937"
                        : "#d1d5db",
                      background:
                        isToday && !isSelected ? "#fef08a" : "transparent",
                      borderRadius: "50%",
                      width: "22px",
                      height: "22px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {date.getDate()}
                  </span>

                  {hasBookings && (
                    <span
                      style={{
                        fontSize: "10px",
                        fontWeight: 800,
                        color: isSelected ? "#86efac" : "#15803d",
                        background: isSelected
                          ? "rgba(134,239,172,0.2)"
                          : "#dcfce7",
                        borderRadius: "99px",
                        padding: "1px 6px",
                        lineHeight: "1.3",
                      }}
                    >
                      {dayBookings.length}
                    </span>
                  )}
                </div>

                {/* Tour Chips */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "3px",
                    flex: 1,
                  }}
                >
                  {dayBookings.slice(0, maxShow).map((b, bi) => {
                    const st = statusStyle(b.status);
                    const hasNote = Boolean(b.notes && b.notes.trim().length > 0);
                    return (
                      <div
                        key={bi}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDay(date);
                          onEditBooking(b);
                        }}
                        title={`Click to update status & notes\nGuest: ${b.guest}\nStatus: ${b.status}${hasNote ? `\nNote: ${b.notes}` : ""}`}
                        style={{
                          fontSize: "10px",
                          lineHeight: "1.25",
                          padding: "3px 5px",
                          borderRadius: "4px",
                          background: isSelected
                            ? "rgba(255,255,255,0.15)"
                            : st.bg,
                          color: isSelected ? "#f3f4f6" : st.text,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          borderLeft: `3px solid ${st.dot}`,
                          fontWeight: 600,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          cursor: "pointer",
                        }}
                      >
                        <span
                          style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {b.tour.length > 17
                            ? b.tour.slice(0, 16) + "…"
                            : b.tour}
                        </span>
                        {hasNote && (
                          <span
                            title="Has note"
                            style={{
                              marginLeft: "3px",
                              fontSize: "9px",
                              opacity: 0.8,
                            }}
                          >
                            📝
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {dayBookings.length > maxShow && (
                    <div
                      style={{
                        fontSize: "10px",
                        fontWeight: 600,
                        color: isSelected ? "#9ca3af" : "#6b7280",
                        paddingLeft: "5px",
                        marginTop: "auto",
                      }}
                    >
                      +{dayBookings.length - maxShow} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div
          style={{
            display: "flex",
            gap: "14px",
            marginTop: "16px",
            flexWrap: "wrap",
            padding: "8px 12px",
            background: "#f9fafb",
            borderRadius: "8px",
          }}
        >
          <span style={{ fontSize: "11px", fontWeight: 700, color: "#6b7280" }}>
            Status Colors:
          </span>
          {ALL_STATUS_KEYS.map((key) => {
            const st = STATUS_CONFIGS[key];
            return (
              <span
                key={key}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "11px",
                  color: "#4b5563",
                  fontWeight: 500,
                }}
              >
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "2px",
                    background: st.dot,
                    display: "inline-block",
                  }}
                />
                {key}
              </span>
            );
          })}
        </div>
      </div>

      {/* Day detail panel */}
      <div
        style={{
          width: "340px",
          flexShrink: 0,
          border: "1px solid #e5e7eb",
          borderRadius: "14px",
          overflow: "hidden",
          background: "#fff",
          boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
        }}
      >
        {selectedDay ? (
          <>
            <div
              style={{
                padding: "16px 18px",
                background: "#111827",
                color: "#fff",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  opacity: 0.75,
                  marginBottom: "2px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  fontWeight: 700,
                }}
              >
                {DAYS[selectedDay.getDay()]}
              </div>
              <div
                style={{
                  fontSize: "1.8rem",
                  fontWeight: 800,
                  lineHeight: 1.1,
                  letterSpacing: "-0.02em",
                }}
              >
                {selectedDay.getDate()}
              </div>
              <div style={{ fontSize: "13px", opacity: 0.85 }}>
                {MONTHS[selectedDay.getMonth()]} {selectedDay.getFullYear()}
              </div>
            </div>

            <div style={{ padding: "14px" }}>
              {selectedDayBookings.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "32px 10px",
                    color: "#9ca3af",
                    fontSize: "13px",
                  }}
                >
                  <div style={{ fontSize: "1.8rem", marginBottom: "8px" }}>
                    📅
                  </div>
                  <b>No bookings for this departure date.</b>
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontSize: "12px",
                      color: "#b0b7c3",
                    }}
                  >
                    Click any day on the calendar to view its journeys.
                  </p>
                </div>
              ) : (
                <>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "12px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 800,
                        color: "#9ca3af",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                      }}
                    >
                      {selectedDayBookings.length} Journey
                      {selectedDayBookings.length !== 1 ? "s" : ""}
                    </span>
                    <span style={{ fontSize: "11px", color: "#6b7280" }}>
                      Click card to edit status
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                      maxHeight: "540px",
                      overflowY: "auto",
                    }}
                  >
                    {selectedDayBookings.map((b, i) => {
                      const st = statusStyle(b.status);
                      const hasNote = Boolean(
                        b.notes && b.notes.trim().length > 0
                      );
                      return (
                        <div
                          key={i}
                          style={{
                            padding: "12px 14px",
                            borderRadius: "10px",
                            background: st.bg,
                            border: `1px solid ${st.border}`,
                            borderLeft: `5px solid ${st.dot}`,
                            boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
                            position: "relative",
                          }}
                        >
                          {/* Top: Guest and Value */}
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              marginBottom: "4px",
                            }}
                          >
                            <div>
                              <div
                                style={{
                                  fontWeight: 800,
                                  fontSize: "14px",
                                  color: "#111827",
                                }}
                              >
                                {b.guest}
                              </div>
                              <code
                                style={{
                                  fontSize: "11px",
                                  color: "#6b7280",
                                  background: "rgba(255,255,255,0.7)",
                                  padding: "1px 5px",
                                  borderRadius: "4px",
                                }}
                              >
                                {b.reference}
                              </code>
                            </div>
                            <span
                              style={{
                                fontSize: "13px",
                                fontWeight: 800,
                                color: "#111827",
                              }}
                            >
                              {b.value}
                            </span>
                          </div>

                          {/* Tour Title */}
                          <div
                            style={{
                              fontSize: "12px",
                              color: "#374151",
                              fontWeight: 600,
                              marginBottom: "8px",
                            }}
                          >
                            {b.tour}
                          </div>

                          {/* Guest details */}
                          {(b.email || b.phone || b.country) && (
                            <div
                              style={{
                                fontSize: "11px",
                                color: "#6b7280",
                                marginBottom: "8px",
                                display: "flex",
                                flexDirection: "column",
                                gap: "2px",
                              }}
                            >
                              {b.email && (
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "5px",
                                  }}
                                >
                                  <Mail size={12} /> {b.email}
                                </div>
                              )}
                              {b.country && (
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "5px",
                                  }}
                                >
                                  <MapPin size={12} /> {b.country} ·{" "}
                                  {b.travellers} guest
                                  {b.travellers !== 1 ? "s" : ""}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Notes Preview Box */}
                          {hasNote && (
                            <div
                              style={{
                                background: "rgba(255,255,255,0.85)",
                                border: "1px solid rgba(0,0,0,0.06)",
                                borderRadius: "6px",
                                padding: "6px 9px",
                                fontSize: "11px",
                                color: "#374151",
                                marginBottom: "10px",
                                whiteSpace: "pre-wrap",
                                wordBreak: "break-word",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  fontWeight: 700,
                                  color: "#4b5563",
                                  marginBottom: "2px",
                                }}
                              >
                                <MessageSquare size={11} /> Admin & Guest Note:
                              </div>
                              {b.notes}
                            </div>
                          )}

                          {/* Status and Action Row */}
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginTop: "6px",
                              paddingTop: "6px",
                              borderTop: "1px solid rgba(0,0,0,0.06)",
                            }}
                          >
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: 700,
                                color: st.text,
                                background: "#fff",
                                padding: "2px 8px",
                                borderRadius: "99px",
                                border: `1px solid ${st.border}`,
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                              }}
                            >
                              <span
                                style={{
                                  width: "6px",
                                  height: "6px",
                                  borderRadius: "50%",
                                  background: st.dot,
                                }}
                              />
                              {b.status}
                            </span>

                            <button
                              onClick={() => onEditBooking(b)}
                              style={{
                                padding: "4px 10px",
                                background: "#111827",
                                color: "#fff",
                                border: "none",
                                borderRadius: "6px",
                                fontSize: "11px",
                                fontWeight: 700,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                                transition: "all 0.1s",
                              }}
                              title="Update status and add note"
                            >
                              <Edit3 size={12} />
                              Update Status
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <div
            style={{
              padding: "40px 20px",
              textAlign: "center",
              color: "#9ca3af",
            }}
          >
            <div style={{ fontSize: "2.2rem", marginBottom: "10px" }}>📅</div>
            <div
              style={{ fontSize: "14px", fontWeight: 700, color: "#4b5563" }}
            >
              Select any date on the calendar
            </div>
            <div
              style={{
                fontSize: "12px",
                marginTop: "6px",
                color: "#9ca3af",
                lineHeight: "1.4",
              }}
            >
              Click on days with tour chips to view guest reservations, read
              notes, and update statuses.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── List View (Table with Search & Quick Update) ─── */
function ListView({
  bookings,
  loading,
  onEditBooking,
}: {
  bookings: BookingItem[];
  loading: boolean;
  onEditBooking: (b: BookingItem) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const q = search.toLowerCase();
      const match =
        b.guest.toLowerCase().includes(q) ||
        b.tour.toLowerCase().includes(q) ||
        b.reference.toLowerCase().includes(q) ||
        (b.email && b.email.toLowerCase().includes(q)) ||
        (b.notes && b.notes.toLowerCase().includes(q));
      if (!match) return false;
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      return true;
    });
  }, [bookings, search, statusFilter]);

  return (
    <div>
      {/* Search and Filters */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          marginBottom: "16px",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            flex: 1,
            minWidth: "240px",
            background: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "8px 12px",
          }}
        >
          <Search size={16} color="#9ca3af" />
          <input
            type="text"
            placeholder="Search guest name, tour, reference, or note keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              border: "none",
              background: "transparent",
              outline: "none",
              fontSize: "13px",
              flex: 1,
              color: "#111827",
            }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#9ca3af",
                padding: "2px",
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            padding: "8px 14px",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            fontSize: "13px",
            background: "#fff",
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          <option value="all">All statuses ({bookings.length})</option>
          {ALL_STATUS_KEYS.map((k) => (
            <option key={k} value={k}>
              {k} ({bookings.filter((b) => b.status === k).length})
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div
        style={{
          overflowX: "auto",
          border: "1px solid #e5e7eb",
          borderRadius: "10px",
        }}
      >
        <table className="booking-table" style={{ margin: 0 }}>
          <thead>
            <tr style={{ background: "#f9fafb" }}>
              <th>Reference</th>
              <th>Guest</th>
              <th>Journey</th>
              <th>Start Date</th>
              <th>Value</th>
              <th>Status</th>
              <th>Note</th>
              <th style={{ textAlign: "right" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={8}
                  style={{
                    textAlign: "center",
                    padding: "3rem",
                    color: "#9ca3af",
                  }}
                >
                  <RefreshCw
                    size={20}
                    className="animate-spin"
                    style={{ margin: "0 auto 8px" }}
                  />
                  Loading live bookings from Cloudflare D1…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  style={{
                    textAlign: "center",
                    padding: "3rem",
                    color: "#9ca3af",
                  }}
                >
                  No bookings match your search query.
                </td>
              </tr>
            ) : (
              filtered.map((b, i) => {
                const st = statusStyle(b.status);
                const hasNote = Boolean(b.notes && b.notes.trim().length > 0);
                return (
                  <tr key={i}>
                    <td>
                      <code
                        style={{
                          fontSize: "12px",
                          background: "#f3f4f6",
                          padding: "3px 7px",
                          borderRadius: "4px",
                          fontWeight: 700,
                          color: "#111827",
                        }}
                      >
                        {b.reference}
                      </code>
                    </td>
                    <td>
                      <div>
                        <b>{b.guest}</b>
                        {b.email && (
                          <div style={{ fontSize: "11px", color: "#6b7280" }}>
                            {b.email}
                          </div>
                        )}
                      </div>
                    </td>
                    <td
                      style={{
                        maxWidth: "180px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        fontWeight: 600,
                      }}
                    >
                      {b.tour}
                    </td>
                    <td>{b.date}</td>
                    <td>
                      <b>{b.value}</b>
                    </td>
                    <td>
                      <button
                        onClick={() => onEditBooking(b)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          padding: "3px 10px",
                          borderRadius: "99px",
                          fontSize: "12px",
                          fontWeight: 700,
                          background: st.bg,
                          color: st.text,
                          border: `1px solid ${st.border}`,
                          cursor: "pointer",
                          transition: "transform 0.1s",
                        }}
                        title="Click to change status"
                      >
                        <span
                          style={{
                            width: "6px",
                            height: "6px",
                            borderRadius: "50%",
                            background: st.dot,
                          }}
                        />
                        {b.status}
                      </button>
                    </td>
                    <td style={{ maxWidth: "200px" }}>
                      {hasNote ? (
                        <span
                          title={b.notes}
                          style={{
                            fontSize: "11px",
                            color: "#374151",
                            background: "#f9fafb",
                            padding: "3px 8px",
                            borderRadius: "4px",
                            border: "1px solid #f0f0f0",
                            display: "inline-block",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            maxWidth: "180px",
                          }}
                        >
                          📝 {b.notes}
                        </span>
                      ) : (
                        <span style={{ fontSize: "11px", color: "#d1d5db" }}>
                          —
                        </span>
                      )}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <button
                        onClick={() => onEditBooking(b)}
                        className="button button-outline"
                        style={{
                          padding: "4px 10px",
                          fontSize: "12px",
                          fontWeight: 600,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Edit3 size={13} />
                        Update
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── Status & Note Modal ─── */
function StatusNoteModal({
  booking,
  onClose,
  onSave,
}: {
  booking: BookingItem;
  onClose: () => void;
  onSave: (
    booking: BookingItem,
    newStatus: string,
    newNote: string
  ) => Promise<void>;
}) {
  const [selectedStatus, setSelectedStatus] = useState(booking.status);
  const [noteContent, setNoteContent] = useState(booking.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [includeTimestamp, setIncludeTimestamp] = useState(false);

  function insertPreset(preset: string) {
    if (noteContent.trim().length === 0) {
      setNoteContent(preset);
    } else {
      setNoteContent((prev) => `${prev.trim()}\n• ${preset}`);
    }
  }

  function addTimestampPrefix() {
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    const prefix = `[${dateStr} - ${selectedStatus}]: `;
    if (noteContent.trim().length === 0) {
      setNoteContent(prefix);
    } else {
      setNoteContent((prev) => `${prev.trim()}\n${prefix}`);
    }
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    let finalNote = noteContent.trim();
    if (includeTimestamp && finalNote.length > 0) {
      const now = new Date();
      const dateStr = now.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      // Prefix only if not already containing this status
      if (!finalNote.startsWith(`[${dateStr}`)) {
        finalNote = `[${dateStr} · ${selectedStatus}]: ${finalNote}`;
      }
    }

    await onSave(booking, selectedStatus, finalNote);
    setSaving(false);
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "1rem",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: "16px",
          width: "100%",
          maxWidth: "580px",
          overflow: "hidden",
          boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
          display: "flex",
          flexDirection: "column",
          maxHeight: "92vh",
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: "18px 24px",
            background: "#111827",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "11px",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#9ca3af",
                fontWeight: 700,
              }}
            >
              Booking Management
            </div>
            <h3
              style={{
                margin: "2px 0 0",
                fontSize: "1.25rem",
                fontWeight: 800,
                color: "#fff",
              }}
            >
              Update Status & Add Note
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "none",
              borderRadius: "50%",
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#fff",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <form
          onSubmit={handleFormSubmit}
          style={{
            padding: "20px 24px",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          {/* Booking Summary Box */}
          <div
            style={{
              background: "#f9fafb",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
              padding: "12px 16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "8px",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <b style={{ fontSize: "14px", color: "#111827" }}>
                  {booking.guest}
                </b>
                <code
                  style={{
                    fontSize: "11px",
                    background: "#e5e7eb",
                    padding: "2px 6px",
                    borderRadius: "4px",
                  }}
                >
                  {booking.reference}
                </code>
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "#4b5563",
                  marginTop: "2px",
                }}
              >
                {booking.tour}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: 800,
                  color: "#111827",
                }}
              >
                {booking.value}
              </div>
              <div style={{ fontSize: "11px", color: "#6b7280" }}>
                Start: {booking.date}
              </div>
            </div>
          </div>

          {/* Status Selection Buttons */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: "12px",
                fontWeight: 800,
                color: "#374151",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: "8px",
              }}
            >
              Select New Status
            </label>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: "8px",
              }}
            >
              {ALL_STATUS_KEYS.map((key) => {
                const st = STATUS_CONFIGS[key];
                const isSelected = selectedStatus === key;
                const IconComponent = st.icon;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedStatus(key)}
                    style={{
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: isSelected
                        ? `2px solid ${st.dot}`
                        : "1px solid #e5e7eb",
                      background: isSelected ? st.bg : "#fff",
                      color: isSelected ? st.text : "#374151",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      textAlign: "left",
                      gap: "4px",
                      boxShadow: isSelected
                        ? `0 2px 8px ${st.dot}25`
                        : "none",
                      transition: "all 0.12s",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        width: "100%",
                      }}
                    >
                      <IconComponent
                        size={15}
                        color={isSelected ? st.dot : "#6b7280"}
                      />
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: "12px",
                          flex: 1,
                        }}
                      >
                        {key}
                      </span>
                      {isSelected && (
                        <Check
                          size={14}
                          color={st.dot}
                          style={{ strokeWidth: 3 }}
                        />
                      )}
                    </div>
                    <span
                      style={{
                        fontSize: "10px",
                        opacity: 0.75,
                        lineHeight: 1.2,
                      }}
                    >
                      {st.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes Input Area */}
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "6px",
              }}
            >
              <label
                style={{
                  fontSize: "12px",
                  fontWeight: 800,
                  color: "#374151",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Status Note & Internal Remarks
              </label>
              <button
                type="button"
                onClick={addTimestampPrefix}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "#2563eb",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "3px",
                }}
              >
                <Plus size={12} /> Add Timestamp
              </button>
            </div>

            <textarea
              rows={4}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Record a note for this status change (e.g. Deposit verified via bank wire, guide confirmed, dietary requirements)..."
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                fontSize: "13px",
                outline: "none",
                fontFamily: "inherit",
                resize: "vertical",
                lineHeight: 1.4,
                boxSizing: "border-box",
              }}
            />

            {/* Quick Presets */}
            <div style={{ marginTop: "8px" }}>
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#6b7280",
                  marginBottom: "4px",
                }}
              >
                Quick note presets (click to insert):
              </div>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "5px",
                }}
              >
                {QUICK_NOTE_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => insertPreset(preset)}
                    style={{
                      background: "#f3f4f6",
                      border: "1px solid #e5e7eb",
                      borderRadius: "6px",
                      padding: "3px 8px",
                      fontSize: "11px",
                      color: "#374151",
                      cursor: "pointer",
                      transition: "background 0.1s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "#e5e7eb")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "#f3f4f6")
                    }
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Modal Footer Buttons */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
              paddingTop: "12px",
              borderTop: "1px solid #e5e7eb",
              marginTop: "6px",
            }}
          >
            <button
              type="button"
              onClick={onClose}
              className="button button-outline"
              disabled={saving}
              style={{ padding: "8px 18px", fontSize: "13px" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: "8px 20px",
                borderRadius: "8px",
                background: "#111827",
                color: "#fff",
                fontWeight: 700,
                fontSize: "13px",
                border: "none",
                cursor: saving ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              {saving ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  Saving to D1…
                </>
              ) : (
                <>
                  <Check size={15} />
                  Save Status & Note
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
