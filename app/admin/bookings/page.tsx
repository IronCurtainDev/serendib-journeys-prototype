"use client";

import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  Edit3,
  ExternalLink,
  Globe,
  HelpCircle,
  LayoutGrid,
  List,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  User,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

/* ─── Types ─── */
type BookingItem = {
  id: number | string;
  reference: string;
  firstName?: string;
  lastName?: string;
  guest: string;
  tour: string;
  tourSlug?: string;
  date: string; // e.g. "18 Oct 2026" or "2026-10-18"
  value: string;
  totalPrice?: number;
  status: string;
  notes?: string;
  clientNotes: string;
  adminNotes: string;
  email?: string;
  phone?: string;
  country?: string;
  preferredLanguage?: string;
  travellers?: number;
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

/**
 * Parses raw stored notes into separate Client Request and Admin Confirmation
 */
function parseBookingNotes(rawNotes?: string | null): {
  clientNotes: string;
  adminNotes: string;
} {
  if (!rawNotes || !rawNotes.trim()) {
    return { clientNotes: "", adminNotes: "" };
  }
  const text = rawNotes.trim();

  if (text.includes("--- Admin Confirmation ---") || text.includes("---")) {
    const parts = text.split(/---+\s*(?:Admin Confirmation\s*---+)?/i);
    const client = parts[0].replace(/^Client Request:\s*/i, "").trim();
    const admin = parts
      .slice(1)
      .join("\n")
      .replace(/^Admin Confirmation:\s*/i, "")
      .trim();
    return { clientNotes: client, adminNotes: admin };
  }

  if (
    text.startsWith("Admin Confirmation:") ||
    text.startsWith("[Admin Confirmation]")
  ) {
    return {
      clientNotes: "",
      adminNotes: text.replace(/^\[?Admin Confirmation\]?:\s*/i, "").trim(),
    };
  }

  return { clientNotes: text, adminNotes: "" };
}

/**
 * Combines Client Request and Admin Confirmation into clean stored text
 */
function buildCombinedNotes(clientNotes: string, adminNotes: string): string {
  const c = clientNotes.trim();
  const a = adminNotes.trim();
  if (c && a) {
    return `Client Request:\n${c}\n\n--- Admin Confirmation ---\n${a}`;
  }
  if (a) return `Admin Confirmation:\n${a}`;
  return c;
}

const CONFIRMATION_PRESETS = [
  "✅ Dates and hotels confirmed with local partners",
  "🚗 Private AC vehicle and chauffeur guide assigned",
  "💳 Deposit payment received and verified",
  "🏨 Heritance / luxury boutique stays locked",
  "✈️ Bandaranaike Airport (CMB) pickup scheduled",
  "📄 Client voucher and detailed daily itinerary issued",
  "📞 Pre-trip consultation completed with guest",
  "❌ Cancelled per client request - refund initiated",
];

/* ─── Main Admin Bookings Page ─── */
export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewMode>("month");
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [activeDossierBooking, setActiveDossierBooking] =
    useState<BookingItem | null>(null);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  function notify(msg: string, type: "success" | "error" = "success") {
    setNotification({ type, message: msg });
    setTimeout(() => setNotification(null), 5000);
  }

  async function loadBookings() {
    setLoading(true);
    try {
      const res = await fetch("/api/bookings");
      const data = await res.json();
      if (Array.isArray(data.bookings)) {
        setBookings(
          data.bookings.map((b: any) => {
            const parsed = parseBookingNotes(b.notes);
            return {
              id: b.id ?? b.reference,
              reference: b.reference ?? b.id ?? "SJ-0000",
              firstName: b.firstName ?? "",
              lastName: b.lastName ?? "",
              guest: b.firstName
                ? `${b.firstName} ${b.lastName}`.trim()
                : b.guest ?? "Guest",
              tour: b.tourTitle ?? b.tour ?? "Custom Journey",
              tourSlug: b.tourSlug ?? "",
              date: b.startDate ?? b.date ?? "",
              value: b.totalPrice
                ? `$${Number(b.totalPrice).toLocaleString()}`
                : b.value ?? "$0",
              totalPrice: b.totalPrice,
              status: b.status ?? "New request",
              notes: b.notes ?? "",
              clientNotes: parsed.clientNotes,
              adminNotes: parsed.adminNotes,
              email: b.email ?? "",
              phone: b.phone ?? "",
              country: b.country ?? "United Kingdom",
              preferredLanguage: b.preferredLanguage ?? "English",
              travellers: b.adults ?? b.travellers ?? b.numberOfTravellers ?? 2,
              createdAt: b.createdAt ?? "",
              updatedAt: b.updatedAt ?? "",
            };
          })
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

  // Save status, client notes, and admin confirmation to D1
  async function handleSaveConfirmation(
    targetBooking: BookingItem,
    newStatus: string,
    updatedClientNotes: string,
    updatedAdminNotes: string
  ) {
    const combinedNotes = buildCombinedNotes(
      updatedClientNotes,
      updatedAdminNotes
    );

    // Optimistic UI update
    setBookings((prev) =>
      prev.map((b) =>
        b.reference === targetBooking.reference
          ? {
              ...b,
              status: newStatus,
              notes: combinedNotes,
              clientNotes: updatedClientNotes,
              adminNotes: updatedAdminNotes,
              updatedAt: new Date().toISOString(),
            }
          : b
      )
    );

    if (
      activeDossierBooking &&
      activeDossierBooking.reference === targetBooking.reference
    ) {
      setActiveDossierBooking(null);
    }

    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: targetBooking.reference,
          id:
            typeof targetBooking.id === "number" ? targetBooking.id : undefined,
          status: newStatus,
          notes: combinedNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to update booking status");
      }

      notify(
        `✅ Booking ${targetBooking.reference} saved! Status is now "${newStatus}".`
      );
    } catch (err: any) {
      notify(err.message || "Failed to save confirmation to D1", "error");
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
    <div className="admin-card bookings-card-container">
      {/* ─ Toast / Notification ─ */}
      {notification && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0.85rem 1.2rem",
            borderRadius: "10px",
            marginBottom: "1.25rem",
            background:
              notification.type === "success" ? "#ecfdf5" : "#fef2f2",
            border: `1px solid ${
              notification.type === "success" ? "#a7f3d0" : "#fecaca"
            }`,
            color: notification.type === "success" ? "#065f46" : "#991b1b",
            fontSize: "14px",
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {notification.type === "success" ? (
              <CheckCircle2 size={19} />
            ) : (
              <AlertCircle size={19} />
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
        className="bookings-header-bar"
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
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <h2
              style={{
                margin: "0 0 4px",
                fontSize: "clamp(1.2rem, 3.5vw, 1.4rem)",
                fontWeight: 800,
                letterSpacing: "-0.01em",
              }}
            >
              Bookings & Departure Calendar
            </h2>
            <span
              style={{
                fontSize: "11px",
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: "99px",
                background: "#ecfdf5",
                color: "#065f46",
                border: "1px solid #a7f3d0",
              }}
            >
              Cloudflare D1 Live
            </span>
          </div>
          <div
            style={{
              display: "flex",
              gap: "14px",
              fontSize: "13px",
              color: "#6b7280",
              marginTop: "6px",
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

        <div className="bookings-header-controls" style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button
            className="button button-outline"
            onClick={loadBookings}
            title="Refresh bookings from D1"
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", padding: "8px 14px", fontSize: "13px" }}
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <div
            className="bookings-view-toggle"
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
                padding: "8px 16px",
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
                padding: "8px 16px",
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
          onOpenDossier={(b) => setActiveDossierBooking(b)}
          loading={loading}
        />
      ) : (
        <ListView
          bookings={bookings}
          loading={loading}
          onOpenDossier={(b) => setActiveDossierBooking(b)}
        />
      )}

      {/* ─ Admin Booking Dossier & Confirmation Center Modal ─ */}
      {activeDossierBooking && (
        <BookingDossierModal
          booking={activeDossierBooking}
          onClose={() => setActiveDossierBooking(null)}
          onSave={handleSaveConfirmation}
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
  onOpenDossier,
  loading,
}: {
  currentDate: Date;
  setCurrentDate: (d: Date) => void;
  bookingsByDate: Record<string, BookingItem[]>;
  selectedDay: Date | null;
  setSelectedDay: (d: Date | null) => void;
  selectedDayBookings: BookingItem[];
  onOpenDossier: (b: BookingItem) => void;
  loading: boolean;
}) {
  const today = new Date();
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // 42-cell grid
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
    <div className="calendar-main-layout" style={{ display: "flex", gap: "20px", alignItems: "flex-start" }}>
      {/* Calendar grid */}
      <div style={{ flex: 1, minWidth: 0, width: "100%" }}>
        {/* Nav Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "12px",
            background: "#f9fafb",
            padding: "8px 12px",
            borderRadius: "10px",
            border: "1px solid #f3f4f6",
            gap: "8px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              onClick={prevMonth}
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: "6px",
                padding: "6px 9px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <h3
              style={{
                margin: 0,
                fontSize: "clamp(0.95rem, 3.5vw, 1.1rem)",
                fontWeight: 800,
                minWidth: "130px",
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
                padding: "6px 9px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <button
            onClick={goToday}
            style={{
              padding: "6px 14px",
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "12px",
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
                padding: "4px 0",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
              }}
            >
              <span className="day-header-long">{d}</span>
              <span className="day-header-short">{d[0]}</span>
            </div>
          ))}
        </div>

        {/* Day cells */}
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
                className="calendar-cell-box"
                onClick={() => {
                  const nextVal = isSelected ? null : date;
                  setSelectedDay(nextVal);
                  if (nextVal && typeof window !== "undefined" && window.innerWidth < 960) {
                    setTimeout(() => {
                      const el = document.getElementById("day-detail-panel");
                      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }, 100);
                  }
                }}
                style={{
                  minHeight: "96px",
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
                    marginBottom: "3px",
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
                      width: "20px",
                      height: "20px",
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
                        padding: "1px 5px",
                      }}
                    >
                      {dayBookings.length}
                    </span>
                  )}
                </div>

                {/* Desktop tour chips */}
                <div
                  className="calendar-tour-chip-desktop"
                  style={{
                    flexDirection: "column",
                    gap: "3px",
                    flex: 1,
                  }}
                >
                  {dayBookings.slice(0, maxShow).map((b, bi) => {
                    const st = statusStyle(b.status);
                    const hasClientNotes = Boolean(
                      b.clientNotes && b.clientNotes.trim().length > 0
                    );
                    const hasAdminNotes = Boolean(
                      b.adminNotes && b.adminNotes.trim().length > 0
                    );
                    return (
                      <div
                        key={bi}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDay(date);
                          onOpenDossier(b);
                        }}
                        title={`Click to view client details & put confirmations\nGuest: ${b.guest}\nTour: ${b.tour}\nStatus: ${b.status}${
                          hasClientNotes
                            ? `\nClient Request: ${b.clientNotes}`
                            : ""
                        }${
                          hasAdminNotes
                            ? `\nAdmin Confirmation: ${b.adminNotes}`
                            : ""
                        }`}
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
                        <div style={{ display: "flex", gap: "2px" }}>
                          {hasClientNotes && (
                            <span title="Client entered requests">💬</span>
                          )}
                          {hasAdminNotes && (
                            <span title="Admin confirmations entered">🛡️</span>
                          )}
                        </div>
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

                {/* Mobile indicator dots / badge */}
                {hasBookings && (
                  <div
                    className="calendar-tour-badge-mobile"
                    style={{
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "2px",
                      marginTop: "auto",
                      flexWrap: "wrap",
                      paddingTop: "2px",
                    }}
                  >
                    {dayBookings.slice(0, 3).map((b, bi) => {
                      const st = statusStyle(b.status);
                      return (
                        <span
                          key={bi}
                          style={{
                            width: "6px",
                            height: "6px",
                            borderRadius: "50%",
                            background: isSelected ? "#86efac" : st.dot,
                            display: "inline-block",
                          }}
                        />
                      );
                    })}
                    {dayBookings.length > 3 && (
                      <span
                        style={{
                          fontSize: "8px",
                          fontWeight: 800,
                          color: isSelected ? "#86efac" : "#16a34a",
                        }}
                      >
                        +
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div
          style={{
            display: "flex",
            gap: "12px",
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
                  gap: "5px",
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
        id="day-detail-panel"
        className="calendar-day-detail-panel"
        style={{
          width: "350px",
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
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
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

                <button
                  onClick={() => setSelectedDay(null)}
                  title="Close day view"
                  style={{
                    background: "rgba(255,255,255,0.15)",
                    border: "none",
                    color: "#fff",
                    borderRadius: "50%",
                    width: "28px",
                    height: "28px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <X size={15} />
                </button>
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
                  <b>No journeys depart this day.</b>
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
                      flexWrap: "wrap",
                      gap: "6px",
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
                      {selectedDayBookings.length} Departure
                      {selectedDayBookings.length !== 1 ? "s" : ""}
                    </span>
                    <span style={{ fontSize: "11px", color: "#6b7280" }}>
                      Click card for details & confirmation
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                      maxHeight: "560px",
                      overflowY: "auto",
                    }}
                  >
                    {selectedDayBookings.map((b, i) => {
                      const st = statusStyle(b.status);
                      const hasClientNotes = Boolean(
                        b.clientNotes && b.clientNotes.trim().length > 0
                      );
                      const hasAdminNotes = Boolean(
                        b.adminNotes && b.adminNotes.trim().length > 0
                      );

                      return (
                        <div
                          key={i}
                          onClick={() => onOpenDossier(b)}
                          style={{
                            padding: "12px 14px",
                            borderRadius: "10px",
                            background: st.bg,
                            border: `1px solid ${st.border}`,
                            borderLeft: `5px solid ${st.dot}`,
                            boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
                            cursor: "pointer",
                            transition: "all 0.12s",
                          }}
                        >
                          {/* Top row */}
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              marginBottom: "4px",
                              flexWrap: "wrap",
                              gap: "6px",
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
                                  background: "rgba(255,255,255,0.8)",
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

                          {/* Client details pills */}
                          <div
                            style={{
                              fontSize: "11px",
                              color: "#4b5563",
                              marginBottom: "8px",
                              display: "flex",
                              flexDirection: "column",
                              gap: "3px",
                            }}
                          >
                            {b.email && (
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "5px",
                                  wordBreak: "break-all",
                                }}
                              >
                                <Mail size={12} color="#6b7280" /> {b.email}
                              </div>
                            )}
                            {b.phone && (
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "5px",
                                }}
                              >
                                <Phone size={12} color="#6b7280" /> {b.phone}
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
                                <Globe size={12} color="#6b7280" /> {b.country}{" "}
                                · {b.travellers} guest
                                {b.travellers !== 1 ? "s" : ""}
                              </div>
                            )}
                          </div>

                          {/* What client entered / special requests */}
                          {hasClientNotes && (
                            <div
                              style={{
                                background: "#fff",
                                border: "1px solid #fed7aa",
                                borderRadius: "6px",
                                padding: "6px 9px",
                                fontSize: "11px",
                                color: "#9a3412",
                                marginBottom: "8px",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  fontWeight: 800,
                                  fontSize: "10px",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.04em",
                                  color: "#c2410c",
                                  marginBottom: "2px",
                                }}
                              >
                                <MessageSquare size={11} /> Client Request:
                              </div>
                              <div style={{ fontStyle: "italic" }}>
                                &ldquo;{b.clientNotes}&rdquo;
                              </div>
                            </div>
                          )}

                          {/* Admin confirmation if present */}
                          {hasAdminNotes && (
                            <div
                              style={{
                                background: "#fff",
                                border: "1px solid #bbf7d0",
                                borderRadius: "6px",
                                padding: "6px 9px",
                                fontSize: "11px",
                                color: "#166534",
                                marginBottom: "8px",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  fontWeight: 800,
                                  fontSize: "10px",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.04em",
                                  color: "#15803d",
                                  marginBottom: "2px",
                                }}
                              >
                                <ShieldCheck size={11} /> Admin Confirmation:
                              </div>
                              <div>{b.adminNotes}</div>
                            </div>
                          )}

                          {/* Action Button */}
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginTop: "4px",
                              paddingTop: "6px",
                              borderTop: "1px solid rgba(0,0,0,0.06)",
                              flexWrap: "wrap",
                              gap: "6px",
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
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenDossier(b);
                              }}
                              style={{
                                padding: "6px 12px",
                                background: "#111827",
                                color: "#fff",
                                border: "none",
                                borderRadius: "6px",
                                fontSize: "11px",
                                fontWeight: 700,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                              }}
                            >
                              <Edit3 size={12} /> View Details & Confirm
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
              Select any departure on the calendar
            </div>
            <div
              style={{
                fontSize: "12px",
                marginTop: "6px",
                color: "#9ca3af",
                lineHeight: "1.4",
              }}
            >
              Click on days with tour chips to review what the client entered and
              enter admin confirmations.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── List View (Table with Search & Detailed Actions) ─── */
function ListView({
  bookings,
  loading,
  onOpenDossier,
}: {
  bookings: BookingItem[];
  loading: boolean;
  onOpenDossier: (b: BookingItem) => void;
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
        (b.phone && b.phone.toLowerCase().includes(q)) ||
        (b.country && b.country.toLowerCase().includes(q)) ||
        (b.clientNotes && b.clientNotes.toLowerCase().includes(q)) ||
        (b.adminNotes && b.adminNotes.toLowerCase().includes(q));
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
          gap: "10px",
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
            minWidth: "220px",
            background: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "8px 12px",
          }}
        >
          <Search size={16} color="#9ca3af" />
          <input
            type="text"
            placeholder="Search client, reference, phone, tour..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              border: "none",
              background: "transparent",
              outline: "none",
              fontSize: "13px",
              flex: 1,
              color: "#111827",
              minWidth: "120px",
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
            padding: "8px 12px",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            fontSize: "13px",
            background: "#fff",
            fontWeight: 500,
            cursor: "pointer",
            flex: "0 0 auto",
            minWidth: "150px",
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

      {/* ─── Mobile Cards List View (Shown on screens < 768px) ─── */}
      <div className="bookings-mobile-cards-container">
        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: "3rem 1rem",
              color: "#9ca3af",
              background: "#fff",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
            }}
          >
            <RefreshCw
              size={22}
              className="animate-spin"
              style={{ margin: "0 auto 8px" }}
            />
            Loading live bookings from Cloudflare D1…
          </div>
        ) : filtered.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "3rem 1rem",
              color: "#9ca3af",
              background: "#fff",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
            }}
          >
            No bookings match your search query.
          </div>
        ) : (
          filtered.map((b, i) => {
            const st = statusStyle(b.status);
            const hasClientNotes = Boolean(
              b.clientNotes && b.clientNotes.trim().length > 0
            );
            const hasAdminNotes = Boolean(
              b.adminNotes && b.adminNotes.trim().length > 0
            );

            return (
              <div
                key={i}
                onClick={() => onOpenDossier(b)}
                style={{
                  background: "#fff",
                  border: `1px solid ${st.border}`,
                  borderLeft: `5px solid ${st.dot}`,
                  borderRadius: "12px",
                  padding: "14px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                {/* Header: Reference, Status, Price */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "6px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <code
                      style={{
                        fontSize: "12px",
                        background: "#f3f4f6",
                        padding: "2px 7px",
                        borderRadius: "4px",
                        fontWeight: 700,
                        color: "#111827",
                      }}
                    >
                      {b.reference}
                    </code>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 700,
                        color: st.text,
                        background: st.bg,
                        padding: "2px 8px",
                        borderRadius: "99px",
                        border: `1px solid ${st.border}`,
                        display: "inline-flex",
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
                  </div>

                  <span style={{ fontSize: "15px", fontWeight: 800, color: "#111827" }}>
                    {b.value}
                  </span>
                </div>

                {/* Guest and Tour */}
                <div>
                  <div style={{ fontSize: "15px", fontWeight: 800, color: "#111827", lineHeight: 1.2 }}>
                    {b.guest}
                  </div>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: "#4b5563", marginTop: "2px" }}>
                    {b.tour}
                  </div>
                </div>

                {/* Departure metadata */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    fontSize: "12px",
                    color: "#6b7280",
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <Calendar size={13} color="#9ca3af" />
                    {b.date}
                  </span>
                  <span>·</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <Users size={13} color="#9ca3af" />
                    {b.travellers} guest{b.travellers !== 1 ? "s" : ""}
                  </span>
                  {b.country && (
                    <>
                      <span>·</span>
                      <span>{b.country}</span>
                    </>
                  )}
                </div>

                {/* Contact quick links */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    fontSize: "12px",
                    color: "#4b5563",
                    flexWrap: "wrap",
                  }}
                >
                  {b.email && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", wordBreak: "break-all" }}>
                      <Mail size={12} color="#9ca3af" /> {b.email}
                    </span>
                  )}
                  {b.phone && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                      <Phone size={12} color="#9ca3af" /> {b.phone}
                    </span>
                  )}
                </div>

                {/* Client request preview if present */}
                {hasClientNotes && (
                  <div
                    style={{
                      background: "#fff7ed",
                      border: "1px solid #fed7aa",
                      borderRadius: "6px",
                      padding: "6px 9px",
                      fontSize: "11px",
                      color: "#9a3412",
                    }}
                  >
                    <b
                      style={{
                        color: "#c2410c",
                        textTransform: "uppercase",
                        fontSize: "10px",
                        display: "block",
                        marginBottom: "2px",
                        letterSpacing: "0.04em",
                      }}
                    >
                      💬 Client Request:
                    </b>
                    <span style={{ fontStyle: "italic" }}>
                      &ldquo;{b.clientNotes}&rdquo;
                    </span>
                  </div>
                )}

                {/* Admin confirmation preview if present */}
                {hasAdminNotes && (
                  <div
                    style={{
                      background: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      borderRadius: "6px",
                      padding: "6px 9px",
                      fontSize: "11px",
                      color: "#166534",
                    }}
                  >
                    <b
                      style={{
                        color: "#15803d",
                        textTransform: "uppercase",
                        fontSize: "10px",
                        display: "block",
                        marginBottom: "2px",
                        letterSpacing: "0.04em",
                      }}
                    >
                      🛡️ Admin Confirmation:
                    </b>
                    <span>{b.adminNotes}</span>
                  </div>
                )}

                {/* Action button */}
                <div
                  style={{
                    marginTop: "4px",
                    paddingTop: "8px",
                    borderTop: "1px solid #f3f4f6",
                  }}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenDossier(b);
                    }}
                    style={{
                      width: "100%",
                      padding: "8px 14px",
                      background: "#111827",
                      color: "#fff",
                      border: "none",
                      borderRadius: "8px",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                    }}
                  >
                    <Edit3 size={13} /> View Details & Confirm
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ─── Desktop Table View (Shown on screens >= 768px) ─── */}
      <div
        className="bookings-desktop-table-container"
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
              <th>Client / Traveller</th>
              <th>Journey</th>
              <th>Start Date</th>
              <th>Value</th>
              <th>Status</th>
              <th>Client Request</th>
              <th>Admin Confirmation</th>
              <th style={{ textAlign: "right" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={9}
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
                  colSpan={9}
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
                const hasClientNotes = Boolean(
                  b.clientNotes && b.clientNotes.trim().length > 0
                );
                const hasAdminNotes = Boolean(
                  b.adminNotes && b.adminNotes.trim().length > 0
                );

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
                        <div style={{ fontSize: "11px", color: "#6b7280" }}>
                          {b.email}
                          {b.phone ? ` · ${b.phone}` : ""}
                        </div>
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
                        onClick={() => onOpenDossier(b)}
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
                        }}
                        title="Click to view full client details & confirm"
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
                    <td style={{ maxWidth: "160px" }}>
                      {hasClientNotes ? (
                        <span
                          title={b.clientNotes}
                          style={{
                            fontSize: "11px",
                            color: "#9a3412",
                            background: "#fff7ed",
                            padding: "3px 7px",
                            borderRadius: "4px",
                            border: "1px solid #fed7aa",
                            display: "inline-block",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            maxWidth: "150px",
                          }}
                        >
                          💬 {b.clientNotes}
                        </span>
                      ) : (
                        <span style={{ fontSize: "11px", color: "#d1d5db" }}>
                          None
                        </span>
                      )}
                    </td>
                    <td style={{ maxWidth: "160px" }}>
                      {hasAdminNotes ? (
                        <span
                          title={b.adminNotes}
                          style={{
                            fontSize: "11px",
                            color: "#166534",
                            background: "#f0fdf4",
                            padding: "3px 7px",
                            borderRadius: "4px",
                            border: "1px solid #bbf7d0",
                            display: "inline-block",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            maxWidth: "150px",
                          }}
                        >
                          🛡️ {b.adminNotes}
                        </span>
                      ) : (
                        <span style={{ fontSize: "11px", color: "#d1d5db" }}>
                          Pending
                        </span>
                      )}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <button
                        onClick={() => onOpenDossier(b)}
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
                        View & Confirm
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

/* ─── Admin Booking Dossier & Confirmation Center Modal ─── */
function BookingDossierModal({
  booking,
  onClose,
  onSave,
}: {
  booking: BookingItem;
  onClose: () => void;
  onSave: (
    booking: BookingItem,
    newStatus: string,
    updatedClientNotes: string,
    updatedAdminNotes: string
  ) => Promise<void>;
}) {
  const [selectedStatus, setSelectedStatus] = useState(booking.status);
  const [adminNotesInput, setAdminNotesInput] = useState(
    booking.adminNotes ?? ""
  );
  const [saving, setSaving] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  function copyText(val: string, label: string) {
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2500);
  }

  function insertConfirmationPreset(preset: string) {
    if (adminNotesInput.trim().length === 0) {
      setAdminNotesInput(preset);
    } else {
      setAdminNotesInput((prev) => `${prev.trim()}\n• ${preset}`);
    }
  }

  function addAdminTimestamp() {
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    const prefix = `[${dateStr} - ${selectedStatus}]: `;
    if (adminNotesInput.trim().length === 0) {
      setAdminNotesInput(prefix);
    } else {
      setAdminNotesInput((prev) => `${prev.trim()}\n${prefix}`);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await onSave(
      booking,
      selectedStatus,
      booking.clientNotes ?? "",
      adminNotesInput.trim()
    );
    setSaving(false);
  }

  // Pre-filled WhatsApp link
  const cleanPhone = (booking.phone ?? "").replace(/[^0-9]/g, "");
  const whatsappUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        `Hello ${booking.guest}, this is Serendib Journeys regarding your booking ${booking.reference} for "${booking.tour}". We are pleased to confirm your journey details!`
      )}`
    : null;

  // Pre-filled mailto link
  const mailtoUrl = booking.email
    ? `mailto:${booking.email}?subject=${encodeURIComponent(
        `Serendib Journeys: Confirmation & Itinerary for ${booking.tour} (${booking.reference})`
      )}&body=${encodeURIComponent(
        `Dear ${booking.guest},\n\nThank you for choosing Serendib Journeys for your private journey to Sri Lanka.\n\nBooking Reference: ${booking.reference}\nTour: ${booking.tour}\nDeparture Date: ${booking.date}\nGuests: ${booking.travellers}\nEstimated Total: ${booking.value}\n\nOur team has reviewed your booking and confirmed arrangements with our local specialists and luxury stays.\n\nWarm regards,\nSerendib Journeys Colombo`
      )}`
    : null;

  const currentSt = statusStyle(selectedStatus);

  return (
    <div
      className="booking-dossier-modal-overlay"
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        backdropFilter: "blur(5px)",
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
        className="booking-dossier-modal-card"
        style={{
          background: "#fff",
          borderRadius: "18px",
          width: "100%",
          maxWidth: "880px",
          overflow: "hidden",
          boxShadow: "0 25px 50px -12px rgba(0,0,0,0.3)",
          display: "flex",
          flexDirection: "column",
          maxHeight: "94vh",
        }}
      >
        {/* Header */}
        <div
          className="booking-dossier-header"
          style={{
            padding: "16px 22px",
            background: "#111827",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1, minWidth: "220px" }}>
            <span
              style={{
                fontSize: "12px",
                fontWeight: 800,
                background: "rgba(255,255,255,0.15)",
                color: "#fff",
                padding: "3px 8px",
                borderRadius: "6px",
                letterSpacing: "0.04em",
              }}
            >
              {booking.reference}
            </span>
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
                Admin Review & Confirmation Dossier
              </div>
              <h3
                style={{
                  margin: "1px 0 0",
                  fontSize: "clamp(1.05rem, 3.5vw, 1.25rem)",
                  fontWeight: 800,
                  color: "#fff",
                }}
              >
                {booking.guest} · {booking.tour}
              </h3>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span
              style={{
                fontSize: "11px",
                fontWeight: 700,
                color: currentSt.text,
                background: currentSt.bg,
                border: `1px solid ${currentSt.border}`,
                padding: "3px 10px",
                borderRadius: "99px",
              }}
            >
              {selectedStatus}
            </span>
            <button
              onClick={onClose}
              style={{
                background: "rgba(255,255,255,0.1)",
                border: "none",
                borderRadius: "50%",
                width: "34px",
                height: "34px",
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
        </div>

        {/* Content Body: 2 Columns on desktop, 1 on mobile */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            flex: 1,
          }}
        >
          <div
            className="booking-dossier-grid"
            style={{
              padding: "20px 24px",
              overflowY: "auto",
              display: "grid",
              gridTemplateColumns: "1.1fr 1fr",
              gap: "24px",
              flex: 1,
            }}
          >
            {/* ─── Column 1: What Client Entered ─── */}
            <div
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderBottom: "2px solid #f3f4f6",
                  paddingBottom: "6px",
                  flexWrap: "wrap",
                  gap: "6px",
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "#111827",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <User size={15} color="#2563eb" /> 1. Client Submission Details
                </div>
                <span
                  style={{
                    fontSize: "11px",
                    background: "#f3f4f6",
                    color: "#374151",
                    padding: "2px 8px",
                    borderRadius: "6px",
                    fontWeight: 700,
                    border: "1px solid #e5e7eb",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  🔒 View Only (Client Enquiry)
                </span>
              </div>

              {/* Lead Guest Card */}
              <div
                style={{
                  background: "#f9fafb",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  padding: "14px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                {/* Guest name */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "6px",
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: "11px",
                        color: "#6b7280",
                        textTransform: "uppercase",
                        fontWeight: 700,
                      }}
                    >
                      Lead Traveller
                    </span>
                    <div
                      style={{
                        fontSize: "16px",
                        fontWeight: 800,
                        color: "#111827",
                      }}
                    >
                      {booking.guest}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span
                      style={{
                        fontSize: "11px",
                        color: "#6b7280",
                        textTransform: "uppercase",
                        fontWeight: 700,
                      }}
                    >
                      Total Quoted
                    </span>
                    <div
                      style={{
                        fontSize: "16px",
                        fontWeight: 800,
                        color: "#111827",
                      }}
                    >
                      {booking.value}
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "#fff",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "1px solid #f0f0f0",
                    flexWrap: "wrap",
                    gap: "6px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      fontSize: "13px",
                      color: "#374151",
                      wordBreak: "break-all",
                    }}
                  >
                    <Mail size={15} color="#6b7280" />
                    <b>{booking.email || "No email provided"}</b>
                  </div>
                  {booking.email && (
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button
                        type="button"
                        onClick={() => copyText(booking.email!, "email")}
                        title="Copy email"
                        style={{
                          background: "#f3f4f6",
                          border: "none",
                          borderRadius: "4px",
                          padding: "4px 7px",
                          cursor: "pointer",
                          fontSize: "11px",
                          display: "flex",
                          alignItems: "center",
                          gap: "3px",
                        }}
                      >
                        <Copy size={12} />
                        {copiedField === "email" ? "Copied!" : "Copy"}
                      </button>
                      {mailtoUrl && (
                        <a
                          href={mailtoUrl}
                          className="button button-outline"
                          style={{
                            padding: "4px 8px",
                            fontSize: "11px",
                            textDecoration: "none",
                          }}
                        >
                          Email ↗
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Phone / WhatsApp */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "#fff",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "1px solid #f0f0f0",
                    flexWrap: "wrap",
                    gap: "6px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      fontSize: "13px",
                      color: "#374151",
                    }}
                  >
                    <Phone size={15} color="#6b7280" />
                    <b>{booking.phone || "No phone provided"}</b>
                  </div>
                  {booking.phone && (
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button
                        type="button"
                        onClick={() => copyText(booking.phone!, "phone")}
                        title="Copy phone"
                        style={{
                          background: "#f3f4f6",
                          border: "none",
                          borderRadius: "4px",
                          padding: "4px 7px",
                          cursor: "pointer",
                          fontSize: "11px",
                          display: "flex",
                          alignItems: "center",
                          gap: "3px",
                        }}
                      >
                        <Copy size={12} />
                        {copiedField === "phone" ? "Copied!" : "Copy"}
                      </button>
                      {whatsappUrl && (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            padding: "4px 8px",
                            fontSize: "11px",
                            background: "#25d366",
                            color: "#fff",
                            borderRadius: "4px",
                            textDecoration: "none",
                            fontWeight: 700,
                            display: "flex",
                            alignItems: "center",
                            gap: "3px",
                          }}
                        >
                          <MessageCircle size={12} /> WhatsApp ↗
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Country and Language */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                    gap: "8px",
                  }}
                >
                  <div
                    style={{
                      background: "#fff",
                      padding: "8px 10px",
                      borderRadius: "8px",
                      border: "1px solid #f0f0f0",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "10px",
                        color: "#6b7280",
                        textTransform: "uppercase",
                        fontWeight: 700,
                      }}
                    >
                      Country
                    </span>
                    <div
                      style={{
                        fontSize: "13px",
                        fontWeight: 700,
                        color: "#111827",
                        marginTop: "1px",
                      }}
                    >
                      {booking.country || "Not specified"}
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#fff",
                      padding: "8px 10px",
                      borderRadius: "8px",
                      border: "1px solid #f0f0f0",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "10px",
                        color: "#6b7280",
                        textTransform: "uppercase",
                        fontWeight: 700,
                      }}
                    >
                      Language
                    </span>
                    <div
                      style={{
                        fontSize: "13px",
                        fontWeight: 700,
                        color: "#111827",
                        marginTop: "1px",
                      }}
                    >
                      {booking.preferredLanguage || "English"}
                    </div>
                  </div>
                </div>

                {/* Tour, Date and Travellers */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                    gap: "8px",
                  }}
                >
                  <div
                    style={{
                      background: "#fff",
                      padding: "8px 10px",
                      borderRadius: "8px",
                      border: "1px solid #f0f0f0",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "10px",
                        color: "#6b7280",
                        textTransform: "uppercase",
                        fontWeight: 700,
                      }}
                    >
                      Requested Journey
                    </span>
                    <div
                      style={{
                        fontSize: "13px",
                        fontWeight: 700,
                        color: "#111827",
                        marginTop: "1px",
                      }}
                    >
                      {booking.tour}
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#fff",
                      padding: "8px 10px",
                      borderRadius: "8px",
                      border: "1px solid #f0f0f0",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "10px",
                        color: "#6b7280",
                        textTransform: "uppercase",
                        fontWeight: 700,
                      }}
                    >
                      Departure & Guests
                    </span>
                    <div
                      style={{
                        fontSize: "13px",
                        fontWeight: 700,
                        color: "#111827",
                        marginTop: "1px",
                      }}
                    >
                      {booking.date} · {booking.travellers} guest
                      {booking.travellers !== 1 ? "s" : ""}
                    </div>
                  </div>
                </div>
              </div>

              {/* What Client Requested (Special Requests) - Strictly View Only */}
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "6px",
                  }}
                >
                  <label
                    style={{
                      fontSize: "12px",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color: "#374151",
                    }}
                  >
                    💬 Client Special Requests & Notes
                  </label>
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: 700,
                      color: "#6b7280",
                      background: "#f3f4f6",
                      padding: "2px 7px",
                      borderRadius: "4px",
                      border: "1px solid #e5e7eb",
                    }}
                  >
                    View Only
                  </span>
                </div>
                <div
                  style={{
                    background: booking.clientNotes ? "#fff7ed" : "#f9fafb",
                    border: `1px solid ${
                      booking.clientNotes ? "#fed7aa" : "#e5e7eb"
                    }`,
                    borderRadius: "10px",
                    padding: "12px 16px",
                  }}
                >
                  {booking.clientNotes ? (
                    <div
                      style={{
                        fontSize: "13px",
                        color: "#9a3412",
                        lineHeight: "1.5",
                        fontStyle: "italic",
                        fontWeight: 500,
                      }}
                    >
                      &ldquo;{booking.clientNotes}&rdquo;
                    </div>
                  ) : (
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#9ca3af",
                        fontStyle: "italic",
                      }}
                    >
                      No special requests or dietary requirements were submitted by the client for this journey.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ─── Column 2: Admin Confirmation & Actions ─── */}
            <div
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderBottom: "2px solid #f3f4f6",
                  paddingBottom: "6px",
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "#111827",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <ShieldCheck size={15} color="#16a34a" /> 2. Admin Confirmations & Status
                </div>
                <span
                  style={{
                    fontSize: "11px",
                    background: "#ecfdf5",
                    color: "#065f46",
                    padding: "1px 7px",
                    borderRadius: "4px",
                    fontWeight: 600,
                  }}
                >
                  Admin actions
                </span>
              </div>

              {/* Status Selector */}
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
                  Update Journey Status
                </label>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                    gap: "6px",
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
                          padding: "8px 10px",
                          borderRadius: "8px",
                          border: isSelected
                            ? `2px solid ${st.dot}`
                            : "1px solid #e5e7eb",
                          background: isSelected ? st.bg : "#fff",
                          color: isSelected ? st.text : "#374151",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          textAlign: "left",
                          fontWeight: 700,
                          fontSize: "12px",
                          transition: "all 0.1s",
                        }}
                      >
                        <IconComponent
                          size={14}
                          color={isSelected ? st.dot : "#6b7280"}
                        />
                        <span style={{ flex: 1 }}>{key}</span>
                        {isSelected && (
                          <Check
                            size={14}
                            color={st.dot}
                            style={{ strokeWidth: 3 }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Admin Confirmation Textarea */}
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "6px",
                    flexWrap: "wrap",
                    gap: "6px",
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
                    Admin Confirmation & Remarks
                  </label>
                  <button
                    type="button"
                    onClick={addAdminTimestamp}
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
                      padding: "2px 4px",
                    }}
                  >
                    <Plus size={12} /> Add Timestamp
                  </button>
                </div>

                <textarea
                  rows={4}
                  value={adminNotesInput}
                  onChange={(e) => setAdminNotesInput(e.target.value)}
                  placeholder="Enter confirmation details: assigned guide & vehicle, confirmed hotel reservation codes, wire receipt, airport pickup time..."
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid #d1d5db",
                    fontSize: "13px",
                    outline: "none",
                    fontFamily: "inherit",
                    lineHeight: "1.4",
                    boxSizing: "border-box",
                  }}
                />

                {/* Confirmation Presets */}
                <div style={{ marginTop: "8px" }}>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: 700,
                      color: "#6b7280",
                      marginBottom: "4px",
                    }}
                  >
                    Click to insert confirmation presets:
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "4px",
                    }}
                  >
                    {CONFIRMATION_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => insertConfirmationPreset(preset)}
                        style={{
                          background: "#f3f4f6",
                          border: "1px solid #e5e7eb",
                          borderRadius: "6px",
                          padding: "4px 8px",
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

              {/* Direct Client Contact Links */}
              <div
                style={{
                  background: "#f9fafb",
                  border: "1px solid #e5e7eb",
                  borderRadius: "10px",
                  padding: "10px 14px",
                  marginTop: "auto",
                }}
              >
                <div
                  style={{
                    fontSize: "11px",
                    fontWeight: 800,
                    color: "#4b5563",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    marginBottom: "6px",
                  }}
                >
                  Direct Communication with Client
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        padding: "6px 12px",
                        fontSize: "12px",
                        background: "#25d366",
                        color: "#fff",
                        borderRadius: "6px",
                        textDecoration: "none",
                        fontWeight: 700,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                      <MessageCircle size={14} /> Send WhatsApp Confirmation
                    </a>
                  ) : (
                    <span style={{ fontSize: "11px", color: "#9ca3af" }}>
                      No phone for WhatsApp
                    </span>
                  )}

                  {mailtoUrl && (
                    <a
                      href={mailtoUrl}
                      style={{
                        padding: "6px 12px",
                        fontSize: "12px",
                        background: "#fff",
                        border: "1px solid #d1d5db",
                        color: "#374151",
                        borderRadius: "6px",
                        textDecoration: "none",
                        fontWeight: 600,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                      <Mail size={14} /> Email Confirmation Draft
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div
            className="booking-dossier-footer"
            style={{
              padding: "14px 24px",
              background: "#f9fafb",
              borderTop: "1px solid #e5e7eb",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div className="booking-dossier-sync-notice" style={{ fontSize: "12px", color: "#6b7280" }}>
              Changes synchronize live to <b>Cloudflare D1 (serendib-d1)</b>
            </div>

            <div className="booking-dossier-footer-buttons" style={{ display: "flex", gap: "10px" }}>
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
                  padding: "8px 24px",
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
                  boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                }}
              >
                {saving ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    Saving Confirmation to D1…
                  </>
                ) : (
                  <>
                    <Check size={15} />
                    Save & Confirm Booking
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
