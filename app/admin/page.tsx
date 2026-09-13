"use client";

import Link from "@/components/ui/link";
import {
  AlertCircle,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Cloud,
  Compass,
  Database,
  ExternalLink,
  FolderUp,
  HardDrive,
  LayoutDashboard,
  Map,
  Menu,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Tour, Destination, Guide } from "@/db/schema";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";

const nav = [
  [LayoutDashboard, "Overview"],
  [CalendarDays, "Bookings"],
  [Map, "Tours"],
  [Compass, "Destinations"],
  [Users, "Guides"],
  [HardDrive, "Storage & S3"],
  [Settings, "Settings"],
] as const;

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
  travellers?: number;
};

function statusClass(status: string) {
  if (status === "Confirmed" || status === "Published" || status === "Active") return "confirmed";
  if (status.toLowerCase().includes("pending") || status === "Draft" || status === "Reviewing") return "pending";
  if (status.toLowerCase().includes("deleted") || status.toLowerCase().includes("archived")) return "archived";
  return "";
}

export default function Admin() {
  const [active, setActive] = useState("Overview");
  const [liveBookings, setLiveBookings] = useState<BookingItem[]>([]);
  const [toursList, setToursList] = useState<Tour[]>([]);
  const [destinationsList, setDestinationsList] = useState<Destination[]>([]);
  const [guidesList, setGuidesList] = useState<Guide[]>([]);
  const [dbStatus, setDbStatus] = useState<{ d1Connected: boolean; storageBackend: string; bookingCount: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function notify(message: string, type: "success" | "error" = "success") {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  }

  async function loadAllData() {
    setLoading(true);
    try {
      // 1. Fetch Bookings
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
          travellers: b.travellers ?? 2,
        }));
        setLiveBookings(mapped);
      }

      // 2. Fetch Tours (including soft-deleted for admin view)
      const toursRes = await fetch("/api/tours?includeDeleted=true");
      const toursData = await toursRes.json();
      if (Array.isArray(toursData.tours)) {
        setToursList(toursData.tours);
      }

      // 3. Fetch Destinations (including soft-deleted)
      const destRes = await fetch("/api/destinations?includeDeleted=true");
      const destData = await destRes.json();
      if (Array.isArray(destData.destinations)) {
        setDestinationsList(destData.destinations);
      }

      // 4. Fetch Guides (including soft-deleted)
      const guidesRes = await fetch("/api/guides?includeDeleted=true");
      const guidesData = await guidesRes.json();
      if (Array.isArray(guidesData.guides)) {
        setGuidesList(guidesData.guides);
      }

      // 5. Fetch Platform Status
      const statusRes = await fetch("/api/status");
      const statusData = await statusRes.json();
      setDbStatus({
        d1Connected: statusData?.cloudflare?.d1?.status === "connected" || statusData?.cloudflare?.d1?.available === true,
        storageBackend: statusData?.cloudflare?.storage?.backend ?? "local",
        bookingCount: statusData?.cloudflare?.d1?.bookingCount ?? 0,
      });
    } catch (e) {
      console.warn("Failed to load live data:", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAllData();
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
                  {dbStatus.d1Connected ? "Cloudflare D1: Connected" : "D1: Fallback"}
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
              onClick={loadAllData}
              title="Refresh database records"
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

        {/* Global Notification Banner */}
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

        {/* View Switcher */}
        {active === "Overview" && (
          <Dashboard
            setActive={setActive}
            bookings={liveBookings}
            toursCount={toursList.filter((t) => t.isDeleted === 0).length}
            destinationsCount={destinationsList.filter((d) => d.isDeleted === 0).length}
            guidesCount={guidesList.filter((g) => g.isDeleted === 0).length}
          />
        )}
        {active === "Bookings" && (
          <BookingsManager bookings={liveBookings} onRefresh={loadAllData} notify={notify} />
        )}
        {active === "Tours" && (
          <ToursManager tours={toursList} onRefresh={loadAllData} notify={notify} />
        )}
        {active === "Destinations" && (
          <DestinationsManager destinations={destinationsList} onRefresh={loadAllData} notify={notify} />
        )}
        {active === "Guides" && (
          <GuidesManager guides={guidesList} onRefresh={loadAllData} notify={notify} />
        )}
        {active === "Storage & S3" && (
          <StorageModule backend={dbStatus?.storageBackend || "local"} />
        )}
        {active === "Settings" && (
          <SettingsModule dbStatus={dbStatus} onRefresh={loadAllData} />
        )}
      </section>
    </main>
  );
}

/* =========================================================================
   1. OVERVIEW DASHBOARD
   ========================================================================= */
function Dashboard({
  setActive,
  bookings,
  toursCount,
  destinationsCount,
  guidesCount,
}: {
  setActive: (v: string) => void;
  bookings: BookingItem[];
  toursCount: number;
  destinationsCount: number;
  guidesCount: number;
}) {
  const [page, setPage] = useState(1);
  const pageItems = paginate(bookings, page, PAGE_SIZES.adminOverview);

  return (
    <>
      <div className="stat-grid">
        <div className="stat-card" onClick={() => setActive("Bookings")} style={{ cursor: "pointer" }}>
          <span>Active Bookings (D1)</span>
          <b>{bookings.length}</b>
          <small>Stored in Cloudflare D1</small>
        </div>
        <div className="stat-card" onClick={() => setActive("Tours")} style={{ cursor: "pointer" }}>
          <span>Live Tours (D1)</span>
          <b>{toursCount}</b>
          <small>Manage & Soft Delete →</small>
        </div>
        <div className="stat-card" onClick={() => setActive("Destinations")} style={{ cursor: "pointer" }}>
          <span>Destinations</span>
          <b>{destinationsCount}</b>
          <small>Interactive regions →</small>
        </div>
        <div className="stat-card" onClick={() => setActive("Guides")} style={{ cursor: "pointer" }}>
          <span>Local Guides</span>
          <b>{guidesCount}</b>
          <small>Chauffeur & Specialists →</small>
        </div>
      </div>

      <div className="admin-grid">
        <div className="admin-card">
          <div className="results-head">
            <h2>Recent Enquiries (Cloudflare D1)</h2>
            <button className="filter-pill" onClick={() => setActive("Bookings")}>
              Manage all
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
            <h2>Quick Actions</h2>
            <span>Database CRUD</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "1rem" }}>
            <button
              onClick={() => setActive("Tours")}
              className="button button-outline"
              style={{ justifyContent: "flex-start", gap: "10px", width: "100%" }}
            >
              <Map size={16} /> <b>Create or Edit Tours</b>
            </button>
            <button
              onClick={() => setActive("Destinations")}
              className="button button-outline"
              style={{ justifyContent: "flex-start", gap: "10px", width: "100%" }}
            >
              <Compass size={16} /> <b>Manage Destinations</b>
            </button>
            <button
              onClick={() => setActive("Guides")}
              className="button button-outline"
              style={{ justifyContent: "flex-start", gap: "10px", width: "100%" }}
            >
              <Users size={16} /> <b>Manage Tour Guides</b>
            </button>
            <button
              onClick={() => setActive("Storage & S3")}
              className="button button-outline"
              style={{ justifyContent: "flex-start", gap: "10px", width: "100%" }}
            >
              <FolderUp size={16} /> <b>Upload Media to S3 / R2</b>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* =========================================================================
   2. TOURS MANAGEMENT (CREATE, EDIT, SOFT-DELETE, RESTORE)
   ========================================================================= */
function ToursManager({
  tours,
  onRefresh,
  notify,
}: {
  tours: Tour[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: "success" | "error") => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "archived">("all");
  const [page, setPage] = useState(1);
  const [editingTour, setEditingTour] = useState<Tour | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const activeCount = tours.filter((t) => t.isDeleted === 0).length;
  const archivedCount = tours.filter((t) => t.isDeleted === 1).length;

  const filtered = useMemo(() => {
    return tours.filter((t) => {
      const matchSearch =
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.destination.toLowerCase().includes(search.toLowerCase()) ||
        t.slug.toLowerCase().includes(search.toLowerCase());
      if (!matchSearch) return false;
      if (filter === "active") return t.isDeleted === 0;
      if (filter === "archived") return t.isDeleted === 1;
      return true;
    });
  }, [tours, search, filter]);

  const pagedTours = paginate(filtered, page, PAGE_SIZES.adminTable);

  async function handleSoftDelete(tour: Tour) {
    const isSoftDeleted = tour.isDeleted === 1;
    try {
      const url = `/api/tours?id=${tour.id}${isSoftDeleted ? "&action=restore" : ""}`;
      const res = await fetch(url, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        notify(
          isSoftDeleted
            ? `Tour "${tour.title}" restored! Active on frontend.`
            : `Tour "${tour.title}" soft-deleted (hidden from frontend).`
        );
        await onRefresh();
      } else {
        notify(data.error || "Operation failed", "error");
      }
    } catch (e) {
      notify("Network error while updating tour status", "error");
    }
  }

  async function handleSaveTour(formData: Partial<Tour>) {
    setSubmitting(true);
    try {
      if (isCreating) {
        const res = await fetch("/api/tours", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (res.ok) {
          notify(`New tour "${data.tour?.title || formData.title}" created in Cloudflare D1!`);
          setIsCreating(false);
          await onRefresh();
        } else {
          notify(data.error || "Failed to create tour", "error");
        }
      } else if (editingTour) {
        const res = await fetch("/api/tours", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...formData, id: editingTour.id }),
        });
        const data = await res.json();
        if (res.ok) {
          notify(`Tour "${data.tour?.title || editingTour.title}" updated in Cloudflare D1!`);
          setEditingTour(null);
          await onRefresh();
        } else {
          notify(data.error || "Failed to update tour", "error");
        }
      }
    } catch (e) {
      notify("Network error saving tour", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-card">
      <div className="results-head">
        <div>
          <h2>Tours Management (Cloudflare D1)</h2>
          <span>
            {activeCount} active · {archivedCount} soft-deleted · Live synchronized with frontend
          </span>
        </div>
        <button className="button button-dark" onClick={() => setIsCreating(true)}>
          <Plus size={16} /> Add New Tour
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="admin-filter-bar">
        <div className="admin-search-input">
          <Search size={15} color="#9ca3af" />
          <input
            type="text"
            placeholder="Search tours by title or destination..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="admin-tabs-pill">
          <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>
            All ({tours.length})
          </button>
          <button className={filter === "active" ? "active" : ""} onClick={() => setFilter("active")}>
            Active Only ({activeCount})
          </button>
          <button className={filter === "archived" ? "active" : ""} onClick={() => setFilter("archived")}>
            Archived / Soft-Deleted ({archivedCount})
          </button>
        </div>
      </div>

      {/* Tours Table */}
      <table className="booking-table">
        <thead>
          <tr>
            <th>Tour</th>
            <th>Destination</th>
            <th>Duration</th>
            <th>Price</th>
            <th>Status</th>
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pagedTours.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: "center", padding: "2.5rem", color: "#6b7280" }}>
                No tours matching your filter.
              </td>
            </tr>
          ) : (
            pagedTours.map((tour) => (
              <tr key={tour.id} style={{ opacity: tour.isDeleted === 1 ? 0.65 : 1 }}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <img
                      src={tour.image}
                      alt={tour.title}
                      className="admin-thumb"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=300&q=80";
                      }}
                    />
                    <div>
                      <b>{tour.title}</b>
                      <br />
                      <small style={{ color: "#6b7280" }}>
                        /{tour.slug} · {tour.style}
                      </small>
                    </div>
                  </div>
                </td>
                <td>{tour.destination}</td>
                <td>{tour.duration} days</td>
                <td>
                  <b>${tour.price.toLocaleString()}</b>
                </td>
                <td>
                  <span className={`status ${tour.isDeleted === 1 ? "archived" : "active"}`}>
                    {tour.isDeleted === 1 ? "Archived (Soft Deleted)" : "Active / Live"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                    {tour.isDeleted === 0 && (
                      <Link
                        href={`/tours/${tour.slug}`}
                        target="_blank"
                        className="admin-action-btn"
                        title="View on live website"
                      >
                        <ExternalLink size={13} /> View
                      </Link>
                    )}
                    <button
                      className="admin-action-btn edit"
                      onClick={() => setEditingTour(tour)}
                      title="Edit Tour"
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      className={`admin-action-btn ${tour.isDeleted === 1 ? "restore" : "delete"}`}
                      onClick={() => handleSoftDelete(tour)}
                      title={tour.isDeleted === 1 ? "Restore to frontend" : "Soft delete from frontend"}
                    >
                      {tour.isDeleted === 1 ? (
                        <>
                          <RotateCcw size={13} /> Restore
                        </>
                      ) : (
                        <>
                          <Trash2 size={13} /> Soft Delete
                        </>
                      )}
                    </button>
                  </div>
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
        label="tours"
      />

      {/* Tour Edit / Create Modal */}
      {(isCreating || editingTour) && (
        <TourModal
          tour={editingTour}
          isCreating={isCreating}
          submitting={submitting}
          onClose={() => {
            setIsCreating(false);
            setEditingTour(null);
          }}
          onSave={handleSaveTour}
        />
      )}
    </div>
  );
}

/* =========================================================================
   3. DESTINATIONS MANAGEMENT
   ========================================================================= */
function DestinationsManager({
  destinations,
  onRefresh,
  notify,
}: {
  destinations: Destination[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: "success" | "error") => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "archived">("all");
  const [page, setPage] = useState(1);
  const [editingDest, setEditingDest] = useState<Destination | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const activeCount = destinations.filter((d) => d.isDeleted === 0).length;
  const archivedCount = destinations.filter((d) => d.isDeleted === 1).length;

  const filtered = useMemo(() => {
    return destinations.filter((d) => {
      const matchSearch =
        d.name.toLowerCase().includes(search.toLowerCase()) ||
        d.tag.toLowerCase().includes(search.toLowerCase()) ||
        d.slug.toLowerCase().includes(search.toLowerCase());
      if (!matchSearch) return false;
      if (filter === "active") return d.isDeleted === 0;
      if (filter === "archived") return d.isDeleted === 1;
      return true;
    });
  }, [destinations, search, filter]);

  const paged = paginate(filtered, page, PAGE_SIZES.adminTable);

  async function handleSoftDelete(dest: Destination) {
    const isSoftDeleted = dest.isDeleted === 1;
    try {
      const url = `/api/destinations?id=${dest.id}${isSoftDeleted ? "&action=restore" : ""}`;
      const res = await fetch(url, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        notify(
          isSoftDeleted
            ? `Destination "${dest.name}" restored! Frontend updated.`
            : `Destination "${dest.name}" soft-deleted (hidden from frontend).`
        );
        await onRefresh();
      } else {
        notify(data.error || "Operation failed", "error");
      }
    } catch (e) {
      notify("Network error updating destination", "error");
    }
  }

  async function handleSaveDestination(formData: Partial<Destination>) {
    setSubmitting(true);
    try {
      if (isCreating) {
        const res = await fetch("/api/destinations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (res.ok) {
          notify(`Destination "${data.destination?.name || formData.name}" created!`);
          setIsCreating(false);
          await onRefresh();
        } else {
          notify(data.error || "Failed to create destination", "error");
        }
      } else if (editingDest) {
        const res = await fetch("/api/destinations", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...formData, id: editingDest.id }),
        });
        const data = await res.json();
        if (res.ok) {
          notify(`Destination "${data.destination?.name || editingDest.name}" updated!`);
          setEditingDest(null);
          await onRefresh();
        } else {
          notify(data.error || "Failed to update destination", "error");
        }
      }
    } catch (e) {
      notify("Network error saving destination", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-card">
      <div className="results-head">
        <div>
          <h2>Destinations Workspace (Cloudflare D1)</h2>
          <span>
            {activeCount} active · {archivedCount} soft-deleted · Updates appear directly on /destinations
          </span>
        </div>
        <button className="button button-dark" onClick={() => setIsCreating(true)}>
          <Plus size={16} /> Add New Destination
        </button>
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search-input">
          <Search size={15} color="#9ca3af" />
          <input
            type="text"
            placeholder="Search destinations by name or tag..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="admin-tabs-pill">
          <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>
            All ({destinations.length})
          </button>
          <button className={filter === "active" ? "active" : ""} onClick={() => setFilter("active")}>
            Active Only ({activeCount})
          </button>
          <button className={filter === "archived" ? "active" : ""} onClick={() => setFilter("archived")}>
            Archived ({archivedCount})
          </button>
        </div>
      </div>

      <table className="booking-table">
        <thead>
          <tr>
            <th>Destination</th>
            <th>Tag / Theme</th>
            <th>Tours Available</th>
            <th>Description Snippet</th>
            <th>Status</th>
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {paged.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "#6b7280" }}>
                No destinations matching filter.
              </td>
            </tr>
          ) : (
            paged.map((d) => (
              <tr key={d.id} style={{ opacity: d.isDeleted === 1 ? 0.65 : 1 }}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <img
                      src={d.image}
                      alt={d.name}
                      className="admin-thumb"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1546708973-b339540b5162?w=300&q=80";
                      }}
                    />
                    <div>
                      <b>{d.name}</b>
                      <br />
                      <small style={{ color: "#6b7280" }}>/{d.slug}</small>
                    </div>
                  </div>
                </td>
                <td>{d.tag}</td>
                <td>{d.tours} tours</td>
                <td style={{ maxWidth: "260px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {d.copy}
                </td>
                <td>
                  <span className={`status ${d.isDeleted === 1 ? "archived" : "active"}`}>
                    {d.isDeleted === 1 ? "Archived" : "Active / Live"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                    {d.isDeleted === 0 && (
                      <Link href="/destinations" target="_blank" className="admin-action-btn" title="View Destinations page">
                        <ExternalLink size={13} /> View
                      </Link>
                    )}
                    <button className="admin-action-btn edit" onClick={() => setEditingDest(d)} title="Edit Destination">
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      className={`admin-action-btn ${d.isDeleted === 1 ? "restore" : "delete"}`}
                      onClick={() => handleSoftDelete(d)}
                      title={d.isDeleted === 1 ? "Restore Destination" : "Soft Delete Destination"}
                    >
                      {d.isDeleted === 1 ? (
                        <>
                          <RotateCcw size={13} /> Restore
                        </>
                      ) : (
                        <>
                          <Trash2 size={13} /> Soft Delete
                        </>
                      )}
                    </button>
                  </div>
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
        label="destinations"
      />

      {(isCreating || editingDest) && (
        <DestinationModal
          destination={editingDest}
          isCreating={isCreating}
          submitting={submitting}
          onClose={() => {
            setIsCreating(false);
            setEditingDest(null);
          }}
          onSave={handleSaveDestination}
        />
      )}
    </div>
  );
}

/* =========================================================================
   4. GUIDES MANAGEMENT
   ========================================================================= */
function GuidesManager({
  guides,
  onRefresh,
  notify,
}: {
  guides: Guide[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: "success" | "error") => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "archived">("all");
  const [page, setPage] = useState(1);
  const [editingGuide, setEditingGuide] = useState<Guide | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const activeCount = guides.filter((g) => g.isDeleted === 0).length;
  const archivedCount = guides.filter((g) => g.isDeleted === 1).length;

  const filtered = useMemo(() => {
    return guides.filter((g) => {
      const matchSearch =
        g.name.toLowerCase().includes(search.toLowerCase()) ||
        g.role.toLowerCase().includes(search.toLowerCase()) ||
        g.base.toLowerCase().includes(search.toLowerCase()) ||
        g.slug.toLowerCase().includes(search.toLowerCase());
      if (!matchSearch) return false;
      if (filter === "active") return g.isDeleted === 0;
      if (filter === "archived") return g.isDeleted === 1;
      return true;
    });
  }, [guides, search, filter]);

  const paged = paginate(filtered, page, PAGE_SIZES.adminTable);

  async function handleSoftDelete(guide: Guide) {
    const isSoftDeleted = guide.isDeleted === 1;
    try {
      const url = `/api/guides?id=${guide.id}${isSoftDeleted ? "&action=restore" : ""}`;
      const res = await fetch(url, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        notify(
          isSoftDeleted
            ? `Guide "${guide.name}" restored! Reappeared on /guides.`
            : `Guide "${guide.name}" soft-deleted (hidden from frontend).`
        );
        await onRefresh();
      } else {
        notify(data.error || "Operation failed", "error");
      }
    } catch (e) {
      notify("Network error updating guide", "error");
    }
  }

  async function handleSaveGuide(formData: Partial<Guide>) {
    setSubmitting(true);
    try {
      if (isCreating) {
        const res = await fetch("/api/guides", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (res.ok) {
          notify(`Guide "${data.guide?.name || formData.name}" registered in Cloudflare D1!`);
          setIsCreating(false);
          await onRefresh();
        } else {
          notify(data.error || "Failed to create guide", "error");
        }
      } else if (editingGuide) {
        const res = await fetch("/api/guides", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...formData, id: editingGuide.id }),
        });
        const data = await res.json();
        if (res.ok) {
          notify(`Guide "${data.guide?.name || editingGuide.name}" updated!`);
          setEditingGuide(null);
          await onRefresh();
        } else {
          notify(data.error || "Failed to update guide", "error");
        }
      }
    } catch (e) {
      notify("Network error saving guide", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-card">
      <div className="results-head">
        <div>
          <h2>Local Guides Workspace (Cloudflare D1)</h2>
          <span>
            {activeCount} active · {archivedCount} soft-deleted · Changes sync with /guides and /guides/[slug]
          </span>
        </div>
        <button className="button button-dark" onClick={() => setIsCreating(true)}>
          <Plus size={16} /> Add New Guide
        </button>
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search-input">
          <Search size={15} color="#9ca3af" />
          <input
            type="text"
            placeholder="Search guides by name, role, base..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="admin-tabs-pill">
          <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>
            All ({guides.length})
          </button>
          <button className={filter === "active" ? "active" : ""} onClick={() => setFilter("active")}>
            Active Only ({activeCount})
          </button>
          <button className={filter === "archived" ? "active" : ""} onClick={() => setFilter("archived")}>
            Archived ({archivedCount})
          </button>
        </div>
      </div>

      <table className="booking-table">
        <thead>
          <tr>
            <th>Guide</th>
            <th>Role & Base</th>
            <th>Experience</th>
            <th>Rating</th>
            <th>Status</th>
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {paged.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "#6b7280" }}>
                No guides matching filter.
              </td>
            </tr>
          ) : (
            paged.map((g) => (
              <tr key={g.id} style={{ opacity: g.isDeleted === 1 ? 0.65 : 1 }}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <img
                      src={g.image}
                      alt={g.name}
                      className="admin-thumb"
                      style={{ borderRadius: "50%" }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80";
                      }}
                    />
                    <div>
                      <b>{g.name}</b>
                      <br />
                      <small style={{ color: "#6b7280" }}>/{g.slug}</small>
                    </div>
                  </div>
                </td>
                <td>
                  {g.role}
                  <br />
                  <small style={{ color: "#6b7280" }}>{g.base}</small>
                </td>
                <td>{g.years} yrs exp</td>
                <td>
                  ★ {g.rating} ({g.reviews})
                </td>
                <td>
                  <span className={`status ${g.isDeleted === 1 ? "archived" : "active"}`}>
                    {g.isDeleted === 1 ? "Archived" : "Active / Live"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                    {g.isDeleted === 0 && (
                      <Link href={`/guides/${g.slug}`} target="_blank" className="admin-action-btn" title="View Guide profile">
                        <ExternalLink size={13} /> View
                      </Link>
                    )}
                    <button className="admin-action-btn edit" onClick={() => setEditingGuide(g)} title="Edit Guide">
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      className={`admin-action-btn ${g.isDeleted === 1 ? "restore" : "delete"}`}
                      onClick={() => handleSoftDelete(g)}
                      title={g.isDeleted === 1 ? "Restore Guide" : "Soft Delete Guide"}
                    >
                      {g.isDeleted === 1 ? (
                        <>
                          <RotateCcw size={13} /> Restore
                        </>
                      ) : (
                        <>
                          <Trash2 size={13} /> Soft Delete
                        </>
                      )}
                    </button>
                  </div>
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
        label="guides"
      />

      {(isCreating || editingGuide) && (
        <GuideModal
          guide={editingGuide}
          isCreating={isCreating}
          submitting={submitting}
          onClose={() => {
            setIsCreating(false);
            setEditingGuide(null);
          }}
          onSave={handleSaveGuide}
        />
      )}
    </div>
  );
}

/* =========================================================================
   5. BOOKINGS MANAGEMENT
   ========================================================================= */
function BookingsManager({
  bookings,
  onRefresh,
  notify,
}: {
  bookings: BookingItem[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: "success" | "error") => void;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return bookings.filter(
      (b) =>
        b.reference.toLowerCase().includes(search.toLowerCase()) ||
        b.guest.toLowerCase().includes(search.toLowerCase()) ||
        b.tour.toLowerCase().includes(search.toLowerCase())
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
        notify(`Booking updated to ${newStatus}`);
        await onRefresh();
      }
    } catch (e) {
      notify("Failed to update status", "error");
    }
  }

  return (
    <div className="admin-card">
      <div className="results-head">
        <div>
          <h2>Client Enquiries & Bookings (Cloudflare D1)</h2>
          <span>{bookings.length} enquiries recorded directly from frontend forms</span>
        </div>
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search-input">
          <Search size={15} color="#9ca3af" />
          <input
            type="text"
            placeholder="Search by reference, traveller or tour..."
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
                No bookings recorded yet.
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

/* =========================================================================
   6. STORAGE & S3 / R2 MODULE
   ========================================================================= */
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
          <FolderUp size={16} /> {isUploading ? "Uploading..." : "Upload Media to Bucket"}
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
                No files uploaded yet. Click <b>Upload Media to Bucket</b> above to test S3 / Cloudflare R2 storage.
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

/* =========================================================================
   7. SETTINGS MODULE
   ========================================================================= */
function SettingsModule({
  dbStatus,
  onRefresh,
}: {
  dbStatus: any;
  onRefresh: () => Promise<void>;
}) {
  return (
    <div className="admin-card">
      <div className="results-head">
        <div>
          <h2>Cloudflare Architecture Configuration</h2>
          <span>Production edge runtime status</span>
        </div>
        <button className="button button-outline" onClick={onRefresh}>
          <RefreshCw size={14} /> Refresh Diagnostic
        </button>
      </div>

      <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div style={{ padding: "1rem", border: "1px solid #e5e7eb", borderRadius: "8px" }}>
          <b>Database: Cloudflare D1</b>
          <p style={{ margin: "4px 0 0", color: "#4b5563", fontSize: "14px" }}>
            Connected to <code>serendib-d1</code> (Database ID: <code>5dfc9e8d-7345-4c8d-9f7b-ec4fce793b84</code>).
            All content (Tours, Destinations, Guides, Bookings) is dynamically persisted in D1.
          </p>
        </div>

        <div style={{ padding: "1rem", border: "1px solid #e5e7eb", borderRadius: "8px" }}>
          <b>Object Storage: Cloudflare R2 / S3</b>
          <p style={{ margin: "4px 0 0", color: "#4b5563", fontSize: "14px" }}>
            Backend: <code>{dbStatus?.storageBackend || "Cloudflare R2"}</code>. Bucket: <code>serendib-bucket</code>.
          </p>
        </div>

        <div style={{ padding: "1rem", border: "1px solid #e5e7eb", borderRadius: "8px" }}>
          <b>Edge Deployment</b>
          <p style={{ margin: "4px 0 0", color: "#4b5563", fontSize: "14px" }}>
            Worker URL: <code>https://serendib-journeys-prototype.alokadevapriya.workers.dev</code>
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   MODALS (CREATE & EDIT FOR TOURS, DESTINATIONS, GUIDES)
   ========================================================================= */

function TourModal({
  tour,
  isCreating,
  submitting,
  onClose,
  onSave,
}: {
  tour: Tour | null;
  isCreating: boolean;
  submitting: boolean;
  onClose: () => void;
  onSave: (data: Partial<Tour>) => void;
}) {
  const [title, setTitle] = useState(tour?.title || "");
  const [slug, setSlug] = useState(tour?.slug || "");
  const [destination, setDestination] = useState(tour?.destination || "Cultural Triangle");
  const [duration, setDuration] = useState(tour?.duration ? String(tour.duration) : "4");
  const [price, setPrice] = useState(tour?.price ? String(tour.price) : "1650");
  const [style, setStyle] = useState(tour?.style || "Culture");
  const [image, setImage] = useState(
    tour?.image || "https://images.unsplash.com/photo-1546708973-b339540b5162?w=1200&q=80"
  );
  const [blurb, setBlurb] = useState(
    tour?.blurb || "Immerse yourself in private temple visits, scenic tea plantations, and heritage stays."
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !destination || !price) {
      alert("Please provide Title, Destination, and Price.");
      return;
    }
    onSave({
      title,
      slug: slug || undefined,
      destination,
      duration: Number(duration) || 4,
      price: Number(price) || 1500,
      style,
      image,
      blurb,
      eyebrow: `${destination} · Private Tour`,
      groupType: "Private",
      rating: tour?.rating || 4.9,
      reviews: tour?.reviews || 16,
    });
  }

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div className="admin-modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.25rem", fontFamily: "var(--font-outfit)" }}>
            {isCreating ? "Create New Tour" : `Edit Tour: ${tour?.title}`}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label>Tour Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Hill Country & Tea Trails"
            />
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Destination Region *</label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Hill Country, Galle, Yala"
              />
            </div>
            <div className="admin-form-group">
              <label>Slug (URL Key)</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="Leave blank to auto-generate"
              />
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Duration (Days) *</label>
              <input
                type="number"
                min="1"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>
            <div className="admin-form-group">
              <label>Starting Price (USD $) *</label>
              <input
                type="number"
                min="50"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="admin-form-group">
            <label>Travel Style / Category</label>
            <select value={style} onChange={(e) => setStyle(e.target.value)}>
              <option value="Culture">Culture & Heritage</option>
              <option value="Wildlife">Wildlife & Safari</option>
              <option value="Coast">Coastal & Marine</option>
              <option value="Highlands">Tea Country & Highlands</option>
              <option value="Wellness">Ayurveda & Wellness</option>
            </select>
          </div>

          <div className="admin-form-group">
            <label>Hero Image URL</label>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="admin-form-group">
            <label>Overview Summary / Blurb</label>
            <textarea
              rows={3}
              value={blurb}
              onChange={(e) => setBlurb(e.target.value)}
              placeholder="Describe what makes this itinerary special..."
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "1.5rem" }}>
            <button type="button" className="button button-outline" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="button button-dark" disabled={submitting}>
              {submitting ? "Saving to D1..." : isCreating ? "Create Tour" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DestinationModal({
  destination,
  isCreating,
  submitting,
  onClose,
  onSave,
}: {
  destination: Destination | null;
  isCreating: boolean;
  submitting: boolean;
  onClose: () => void;
  onSave: (data: Partial<Destination>) => void;
}) {
  const [name, setName] = useState(destination?.name || "");
  const [slug, setSlug] = useState(destination?.slug || "");
  const [tag, setTag] = useState(destination?.tag || "Culture & Heritage");
  const [tours, setTours] = useState(destination?.tours ? String(destination.tours) : "6");
  const [image, setImage] = useState(
    destination?.image || "https://images.unsplash.com/photo-1546708973-b339540b5162?w=1200&q=80"
  );
  const [copy, setCopy] = useState(
    destination?.copy || "Ancient kingdoms, sacred rocks, and UNESCO heritage landmarks."
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !copy) {
      alert("Please provide Name and Description.");
      return;
    }
    onSave({
      name,
      slug: slug || undefined,
      tag,
      tours: Number(tours) || 4,
      image,
      copy,
    });
  }

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div className="admin-modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.25rem", fontFamily: "var(--font-outfit)" }}>
            {isCreating ? "Create Destination" : `Edit Destination: ${destination?.name}`}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label>Destination Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Cultural Triangle, Ella & Tea Country"
            />
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Tag / Theme</label>
              <input
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="e.g. Heritage & Wildlife"
              />
            </div>
            <div className="admin-form-group">
              <label>Number of Tours</label>
              <input
                type="number"
                min="0"
                value={tours}
                onChange={(e) => setTours(e.target.value)}
              />
            </div>
          </div>

          <div className="admin-form-group">
            <label>Image URL</label>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="admin-form-group">
            <label>Description Copy *</label>
            <textarea
              rows={3}
              required
              value={copy}
              onChange={(e) => setCopy(e.target.value)}
              placeholder="Summary of the region's character and highlights..."
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "1.5rem" }}>
            <button type="button" className="button button-outline" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="button button-dark" disabled={submitting}>
              {submitting ? "Saving..." : isCreating ? "Create Destination" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function GuideModal({
  guide,
  isCreating,
  submitting,
  onClose,
  onSave,
}: {
  guide: Guide | null;
  isCreating: boolean;
  submitting: boolean;
  onClose: () => void;
  onSave: (data: Partial<Guide>) => void;
}) {
  const [name, setName] = useState(guide?.name || "");
  const [slug, setSlug] = useState(guide?.slug || "");
  const [role, setRole] = useState(guide?.role || "Chauffeur Guide");
  const [base, setBase] = useState(guide?.base || "Colombo");
  const [years, setYears] = useState(guide?.years ? String(guide.years) : "8");
  const [languages, setLanguages] = useState(
    Array.isArray(guide?.languages) ? guide.languages.join(", ") : "English, Sinhala"
  );
  const [image, setImage] = useState(
    guide?.image || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80"
  );
  const [bio, setBio] = useState(
    guide?.bio || "Experienced travel specialist with extensive knowledge of Sri Lankan flora, history, and secret scenic routes."
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !role || !base) {
      alert("Please provide Name, Role, and Base.");
      return;
    }
    onSave({
      name,
      slug: slug || undefined,
      role,
      base,
      years: Number(years) || 5,
      languages: languages.split(",").map((s) => s.trim()).filter(Boolean) as any,
      image,
      bio,
      rating: guide?.rating || 4.95,
      reviews: guide?.reviews || 28,
    });
  }

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div className="admin-modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.25rem", fontFamily: "var(--font-outfit)" }}>
            {isCreating ? "Register New Guide" : `Edit Guide: ${guide?.name}`}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label>Guide Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Asanka Wickramasinghe"
            />
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Role / Title *</label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Senior Naturalist Guide"
              />
            </div>
            <div className="admin-form-group">
              <label>Base City *</label>
              <input
                type="text"
                required
                value={base}
                onChange={(e) => setBase(e.target.value)}
                placeholder="e.g. Kandy, Galle, Yala"
              />
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Years of Experience</label>
              <input
                type="number"
                min="1"
                value={years}
                onChange={(e) => setYears(e.target.value)}
              />
            </div>
            <div className="admin-form-group">
              <label>Languages Spoken (comma separated)</label>
              <input
                type="text"
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                placeholder="English, Sinhala, German"
              />
            </div>
          </div>

          <div className="admin-form-group">
            <label>Avatar / Photo URL</label>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="admin-form-group">
            <label>Guide Bio & Background</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Describe experience, specialties, and customer praise..."
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "1.5rem" }}>
            <button type="button" className="button button-outline" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="button button-dark" disabled={submitting}>
              {submitting ? "Saving..." : isCreating ? "Register Guide" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
