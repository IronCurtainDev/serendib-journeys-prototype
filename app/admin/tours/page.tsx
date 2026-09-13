"use client";

import Link from "@/components/ui/link";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Tour } from "@/db/schema";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";

export default function AdminToursPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "archived">("all");
  const [page, setPage] = useState(1);
  const [editingTour, setEditingTour] = useState<Tour | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function notify(message: string, type: "success" | "error" = "success") {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4500);
  }

  async function loadTours() {
    setLoading(true);
    try {
      const res = await fetch("/api/tours?includeDeleted=true");
      const data = await res.json();
      if (Array.isArray(data.tours)) {
        setTours(data.tours);
      }
    } catch (e) {
      notify("Failed to load tours from D1", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTours();
  }, []);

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
        await loadTours();
      } else {
        notify(data.error || "Operation failed", "error");
      }
    } catch (e) {
      notify("Network error updating tour status", "error");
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
          await loadTours();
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
          await loadTours();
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
      {/* Notification Banner */}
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
          <h2>Tours Management (Route: /admin/tours)</h2>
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
                {loading ? "Loading tours from Cloudflare D1..." : "No tours matching your filter."}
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
