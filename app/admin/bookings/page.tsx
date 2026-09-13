"use client";

import {
  AlertCircle, CheckCircle2, ChevronLeft, ChevronRight,
  LayoutGrid, List, RefreshCw, X,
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
  email?: string;
  country?: string;
  travellers?: number;
};

type ViewMode = "month" | "list";

/* ─── Helpers ─── */
const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  "New request":    { bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6" },
  "Reviewing":      { bg: "#fef9c3", text: "#854d0e", dot: "#eab308" },
  "Confirmed":      { bg: "#dcfce7", text: "#166534", dot: "#22c55e" },
  "Payment pending":{ bg: "#ffedd5", text: "#9a3412", dot: "#f97316" },
  "Cancelled":      { bg: "#fee2e2", text: "#991b1b", dot: "#ef4444" },
};

function statusStyle(status: string) {
  return STATUS_COLORS[status] ?? { bg: "#f3f4f6", text: "#374151", dot: "#9ca3af" };
}

function parseDate(raw: string): Date | null {
  if (!raw) return null;
  // "18 Oct 2026" → Date
  const d = new Date(raw);
  if (!isNaN(d.getTime())) return d;
  return null;
}

function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/* ─── Main Page ─── */
export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewMode>("month");
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function notify(msg: string, type: "success" | "error" = "success") {
    setNotification({ type, message: msg });
    setTimeout(() => setNotification(null), 4000);
  }

  async function loadBookings() {
    setLoading(true);
    try {
      const res = await fetch("/api/bookings");
      const data = await res.json();
      if (Array.isArray(data.bookings)) {
        setBookings(data.bookings.map((b: any) => ({
          id: b.id ?? b.reference,
          reference: b.reference ?? b.id ?? "SJ-0000",
          guest: b.firstName ? `${b.firstName} ${b.lastName}` : (b.guest ?? "Guest"),
          tour: b.tourTitle ?? b.tour ?? "Custom Journey",
          date: b.startDate ?? b.date ?? "",
          value: b.totalPrice ? `$${Number(b.totalPrice).toLocaleString()}` : (b.value ?? "$0"),
          status: b.status ?? "New request",
          email: b.email,
          country: b.country,
          travellers: b.travellers ?? b.numberOfTravellers ?? 2,
        })));
      }
    } catch { notify("Failed to load bookings", "error"); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadBookings(); }, []);

  // Map bookings to their calendar dates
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

  const confirmed = bookings.filter(b => b.status === "Confirmed").length;
  const pending = bookings.filter(b => b.status === "New request" || b.status === "Reviewing" || b.status === "Payment pending").length;

  return (
    <div className="admin-card" style={{ padding: "1.5rem" }}>
      {notification && (
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0.7rem 1rem", borderRadius:"8px", marginBottom:"1rem", background: notification.type==="success"?"#ecfdf5":"#fef2f2", border:`1px solid ${notification.type==="success"?"#a7f3d0":"#fecaca"}`, color: notification.type==="success"?"#065f46":"#991b1b", fontSize:"14px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
            {notification.type==="success" ? <CheckCircle2 size={17}/> : <AlertCircle size={17}/>}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} style={{ background:"none", border:"none", cursor:"pointer", color:"inherit" }}><X size={15}/></button>
        </div>
      )}

      {/* ─ Header ─ */}
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:"1.25rem", flexWrap:"wrap", gap:"10px" }}>
        <div>
          <h2 style={{ margin:"0 0 4px", fontSize:"1.2rem" }}>Bookings Calendar</h2>
          <div style={{ display:"flex", gap:"16px", fontSize:"13px", color:"#6b7280" }}>
            <span><b style={{ color:"#1a1a1a" }}>{bookings.length}</b> total</span>
            <span><b style={{ color:"#22c55e" }}>{confirmed}</b> confirmed</span>
            <span><b style={{ color:"#f97316" }}>{pending}</b> pending</span>
            <span><b style={{ color:"#1a1a1a" }}>${totalRevenue.toLocaleString()}</b> pipeline</span>
          </div>
        </div>
        <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
          <button className="button button-outline" onClick={loadBookings} title="Refresh">
            <RefreshCw size={14}/> Refresh
          </button>
          <div style={{ display:"flex", border:"1px solid #e5e7eb", borderRadius:"8px", overflow:"hidden" }}>
            <button onClick={() => setView("month")} style={{ padding:"6px 14px", background: view==="month"?"#1a1a1a":"#fff", color: view==="month"?"#fff":"#374151", border:"none", cursor:"pointer", display:"flex", alignItems:"center", gap:"5px", fontSize:"13px" }}>
              <LayoutGrid size={14}/> Month
            </button>
            <button onClick={() => setView("list")} style={{ padding:"6px 14px", background: view==="list"?"#1a1a1a":"#fff", color: view==="list"?"#fff":"#374151", border:"none", cursor:"pointer", display:"flex", alignItems:"center", gap:"5px", fontSize:"13px", borderLeft:"1px solid #e5e7eb" }}>
              <List size={14}/> List
            </button>
          </div>
        </div>
      </div>

      {view === "month" ? (
        <CalendarView
          currentDate={currentDate}
          setCurrentDate={setCurrentDate}
          bookingsByDate={bookingsByDate}
          selectedDay={selectedDay}
          setSelectedDay={setSelectedDay}
          selectedDayBookings={selectedDayBookings}
          loading={loading}
        />
      ) : (
        <ListView bookings={bookings} loading={loading}/>
      )}
    </div>
  );
}

/* ─── Calendar Month View ─── */
function CalendarView({
  currentDate, setCurrentDate, bookingsByDate,
  selectedDay, setSelectedDay, selectedDayBookings, loading,
}: {
  currentDate: Date;
  setCurrentDate: (d: Date) => void;
  bookingsByDate: Record<string, BookingItem[]>;
  selectedDay: Date | null;
  setSelectedDay: (d: Date | null) => void;
  selectedDayBookings: BookingItem[];
  loading: boolean;
}) {
  const today = new Date();
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // Build 6-week grid
  const cells: { date: Date; isCurrentMonth: boolean }[] = [];
  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ date: new Date(year, month - 1, daysInPrevMonth - i), isCurrentMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), isCurrentMonth: true });
  }
  while (cells.length < 42) {
    cells.push({ date: new Date(year, month + 1, cells.length - daysInMonth - firstDay + 1), isCurrentMonth: false });
  }

  function prevMonth() { setCurrentDate(new Date(year, month - 1, 1)); }
  function nextMonth() { setCurrentDate(new Date(year, month + 1, 1)); }
  function goToday() { setCurrentDate(new Date()); setSelectedDay(new Date()); }

  return (
    <div style={{ display:"flex", gap:"16px", alignItems:"flex-start" }}>
      {/* Calendar grid */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Nav */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"12px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
            <button onClick={prevMonth} style={{ background:"#f3f4f6", border:"none", borderRadius:"6px", padding:"5px 8px", cursor:"pointer" }}><ChevronLeft size={16}/></button>
            <h3 style={{ margin:0, fontSize:"1rem", fontWeight:700, minWidth:"160px", textAlign:"center" }}>{MONTHS[month]} {year}</h3>
            <button onClick={nextMonth} style={{ background:"#f3f4f6", border:"none", borderRadius:"6px", padding:"5px 8px", cursor:"pointer" }}><ChevronRight size={16}/></button>
          </div>
          <button onClick={goToday} style={{ padding:"5px 14px", background:"#f3f4f6", border:"1px solid #e5e7eb", borderRadius:"6px", cursor:"pointer", fontSize:"13px", fontWeight:500 }}>Today</button>
        </div>

        {/* Day labels */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7, 1fr)", marginBottom:"4px" }}>
          {DAYS.map(d => (
            <div key={d} style={{ textAlign:"center", fontSize:"11px", fontWeight:700, color:"#9ca3af", padding:"4px 0", letterSpacing:"0.06em", textTransform:"uppercase" }}>{d}</div>
          ))}
        </div>

        {/* Calendar cells */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7, 1fr)", gap:"3px" }}>
          {cells.map(({ date, isCurrentMonth }, i) => {
            const key = isoDate(date);
            const dayBookings = bookingsByDate[key] ?? [];
            const isToday = sameDay(date, today);
            const isSelected = selectedDay ? sameDay(date, selectedDay) : false;
            const hasBookings = dayBookings.length > 0;
            const maxShow = 3;

            return (
              <div
                key={i}
                onClick={() => setSelectedDay(isSelected ? null : date)}
                style={{
                  minHeight: "90px",
                  padding: "5px",
                  borderRadius: "8px",
                  cursor: hasBookings ? "pointer" : "default",
                  background: isSelected ? "#1a1a1a" : isToday ? "#fefce8" : isCurrentMonth ? "#fff" : "#f9fafb",
                  border: isSelected ? "2px solid #1a1a1a" : isToday ? "2px solid #eab308" : "1px solid #f0f0f0",
                  opacity: isCurrentMonth ? 1 : 0.45,
                  transition: "all 0.12s",
                  userSelect: "none",
                }}
              >
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"4px" }}>
                  <span style={{
                    fontSize: "12px", fontWeight: isToday ? 800 : 600,
                    color: isSelected ? "#fff" : isToday ? "#854d0e" : isCurrentMonth ? "#1a1a1a" : "#d1d5db",
                    background: isToday && !isSelected ? "#fef08a" : "transparent",
                    borderRadius: "50%", width: "22px", height: "22px",
                    display:"flex", alignItems:"center", justifyContent:"center",
                  }}>{date.getDate()}</span>
                  {dayBookings.length > 0 && (
                    <span style={{ fontSize:"10px", fontWeight:700, color: isSelected?"#a3e635":"#059669", background: isSelected?"rgba(163,230,53,0.15)":"#dcfce7", borderRadius:"99px", padding:"1px 6px" }}>
                      {dayBookings.length}
                    </span>
                  )}
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:"2px" }}>
                  {dayBookings.slice(0, maxShow).map((b, bi) => {
                    const st = statusStyle(b.status);
                    return (
                      <div key={bi} style={{
                        fontSize:"10px", lineHeight:"1.2", padding:"2px 5px",
                        borderRadius:"4px", background: isSelected ? "rgba(255,255,255,0.15)" : st.bg,
                        color: isSelected ? "#e5e7eb" : st.text,
                        whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis",
                        borderLeft: `3px solid ${isSelected ? st.dot : st.dot}`,
                        fontWeight: 500,
                      }}>
                        {b.tour.length > 18 ? b.tour.slice(0, 17) + "…" : b.tour}
                      </div>
                    );
                  })}
                  {dayBookings.length > maxShow && (
                    <div style={{ fontSize:"10px", color: isSelected ? "#d1d5db" : "#6b7280", paddingLeft:"5px" }}>
                      +{dayBookings.length - maxShow} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div style={{ display:"flex", gap:"12px", marginTop:"14px", flexWrap:"wrap" }}>
          {Object.entries(STATUS_COLORS).map(([status, { dot, bg, text }]) => (
            <span key={status} style={{ display:"flex", alignItems:"center", gap:"5px", fontSize:"11px", color:"#6b7280" }}>
              <span style={{ width:"8px", height:"8px", borderRadius:"2px", background:dot, display:"inline-block" }}/>
              {status}
            </span>
          ))}
        </div>
      </div>

      {/* Day panel */}
      <div style={{
        width: "300px", flexShrink: 0,
        border: "1px solid #e5e7eb", borderRadius: "12px",
        overflow: "hidden", background: "#fff",
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
      }}>
        {selectedDay ? (
          <>
            <div style={{ padding:"14px 16px", background:"#1a1a1a", color:"#fff" }}>
              <div style={{ fontSize:"11px", opacity:0.7, marginBottom:"2px", textTransform:"uppercase", letterSpacing:"0.06em" }}>
                {DAYS[selectedDay.getDay()]}
              </div>
              <div style={{ fontSize:"1.6rem", fontWeight:800, lineHeight:1 }}>{selectedDay.getDate()}</div>
              <div style={{ fontSize:"13px", opacity:0.8 }}>{MONTHS[selectedDay.getMonth()]} {selectedDay.getFullYear()}</div>
            </div>
            <div style={{ padding:"12px" }}>
              {selectedDayBookings.length === 0 ? (
                <div style={{ textAlign:"center", padding:"24px 0", color:"#9ca3af", fontSize:"13px" }}>
                  <div style={{ fontSize:"1.5rem", marginBottom:"6px" }}>📅</div>
                  No bookings this day
                </div>
              ) : (
                <>
                  <div style={{ fontSize:"11px", fontWeight:700, color:"#9ca3af", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"8px" }}>
                    {selectedDayBookings.length} booking{selectedDayBookings.length !== 1 ? "s" : ""}
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
                    {selectedDayBookings.map((b, i) => {
                      const st = statusStyle(b.status);
                      return (
                        <div key={i} style={{ padding:"10px 12px", borderRadius:"8px", background:st.bg, borderLeft:`4px solid ${st.dot}` }}>
                          <div style={{ fontWeight:700, fontSize:"13px", color:"#1a1a1a", marginBottom:"2px" }}>{b.guest}</div>
                          <div style={{ fontSize:"12px", color:"#374151", marginBottom:"4px" }}>{b.tour}</div>
                          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                            <span style={{ fontSize:"11px", fontWeight:600, color:st.text, background:"rgba(255,255,255,0.6)", padding:"1px 6px", borderRadius:"99px" }}>{b.status}</span>
                            <span style={{ fontSize:"12px", fontWeight:700, color:"#1a1a1a" }}>{b.value}</span>
                          </div>
                          {b.email && <div style={{ fontSize:"11px", color:"#6b7280", marginTop:"3px" }}>{b.email}</div>}
                          <div style={{ fontSize:"10px", color:"#9ca3af", marginTop:"2px" }}>{b.reference}</div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <div style={{ padding:"32px 16px", textAlign:"center", color:"#9ca3af" }}>
            <div style={{ fontSize:"2rem", marginBottom:"8px" }}>📅</div>
            <div style={{ fontSize:"13px", fontWeight:500 }}>Click any day to see bookings</div>
            <div style={{ fontSize:"11px", marginTop:"4px" }}>Days with coloured events have bookings</div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── List View (table fallback) ─── */
function ListView({ bookings, loading }: { bookings: BookingItem[]; loading: boolean }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return bookings.filter(b => {
      const q = search.toLowerCase();
      const match = b.guest.toLowerCase().includes(q) || b.tour.toLowerCase().includes(q) || b.reference.toLowerCase().includes(q);
      if (!match) return false;
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      return true;
    });
  }, [bookings, search, statusFilter]);

  const statuses = ["all", ...Array.from(new Set(bookings.map(b => b.status)))];

  return (
    <div>
      <div style={{ display:"flex", gap:"10px", marginBottom:"14px", flexWrap:"wrap" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"8px", flex:1, minWidth:"200px", background:"#f9fafb", border:"1px solid #e5e7eb", borderRadius:"8px", padding:"7px 12px" }}>
          <span style={{ color:"#9ca3af", fontSize:"14px" }}>🔍</span>
          <input type="text" placeholder="Search guest, tour, reference..." value={search} onChange={e=>setSearch(e.target.value)} style={{ border:"none", background:"transparent", outline:"none", fontSize:"13px", flex:1 }}/>
        </div>
        <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} style={{ padding:"7px 12px", border:"1px solid #e5e7eb", borderRadius:"8px", fontSize:"13px", background:"#fff" }}>
          {statuses.map(s=><option key={s} value={s}>{s==="all"?"All statuses":s}</option>)}
        </select>
      </div>
      <table className="booking-table">
        <thead><tr><th>Reference</th><th>Guest</th><th>Tour</th><th>Date</th><th>Value</th><th>Status</th></tr></thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={6} style={{ textAlign:"center", padding:"2rem", color:"#9ca3af" }}>Loading from D1…</td></tr>
          ) : filtered.length === 0 ? (
            <tr><td colSpan={6} style={{ textAlign:"center", padding:"2rem", color:"#9ca3af" }}>No bookings found.</td></tr>
          ) : filtered.map((b, i) => {
            const st = statusStyle(b.status);
            return (
              <tr key={i}>
                <td><code style={{ fontSize:"12px", background:"#f3f4f6", padding:"2px 6px", borderRadius:"4px" }}>{b.reference}</code></td>
                <td><div><b>{b.guest}</b>{b.email&&<><br/><small style={{ color:"#9ca3af" }}>{b.email}</small></>}</div></td>
                <td style={{ maxWidth:"180px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.tour}</td>
                <td>{b.date}</td>
                <td><b>{b.value}</b></td>
                <td><span style={{ padding:"3px 10px", borderRadius:"99px", fontSize:"12px", fontWeight:600, background:st.bg, color:st.text }}>{b.status}</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
