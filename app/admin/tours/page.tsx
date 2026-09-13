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
import { R2ImageUploader } from "@/components/admin/r2-image-uploader";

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
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="button button-outline" onClick={loadTours} title="Refresh from D1">
            <RefreshCw size={15} /> Refresh
          </button>
          <button className="button button-dark" onClick={() => setIsCreating(true)}>
            <Plus size={16} /> Add New Tour
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="admin-filter-bar">
        <div className="admin-search-input">
          <Search size={15} color="#9ca3af" />
          <input
            type="text"
            placeholder="Search tours by title, destination or slug..."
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
            <th>Style</th>
            <th>Status</th>
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pagedTours.length === 0 ? (
            <tr>
              <td colSpan={7} style={{ textAlign: "center", padding: "2.5rem", color: "#6b7280" }}>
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
                        /{tour.slug}
                        {tour.badge ? ` · 🏷 ${tour.badge}` : ""}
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
                  <span style={{
                    display: "inline-block",
                    padding: "2px 8px",
                    borderRadius: "99px",
                    fontSize: "12px",
                    background: "#f3f4f6",
                    color: "#374151",
                  }}>
                    {tour.style}
                  </span>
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

/* ─── Section label helper ─── */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: "11px",
      fontWeight: 700,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "#9ca3af",
      padding: "1rem 0 0.4rem",
      borderBottom: "1px solid #f0f0f0",
      marginBottom: "0.75rem",
    }}>
      {children}
    </div>
  );
}

/* ─── Full-featured Tour Create / Edit Modal ─── */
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
  /* ── Core fields ── */
  const [title, setTitle] = useState(tour?.title || "");
  const [slug, setSlug] = useState(tour?.slug || "");
  const [eyebrow, setEyebrow] = useState(tour?.eyebrow || "");
  const [badge, setBadge] = useState(tour?.badge || "");
  const [destination, setDestination] = useState(tour?.destination || "Cultural Triangle");
  const [duration, setDuration] = useState(tour?.duration ? String(tour.duration) : "4");
  const [price, setPrice] = useState(tour?.price ? String(tour.price) : "1650");
  const [style, setStyle] = useState(tour?.style || "Culture");
  const [groupType, setGroupType] = useState(tour?.groupType || "Private");

  /* ── Media ── */
  const [image, setImage] = useState(
    tour?.image || "https://images.unsplash.com/photo-1546708973-b339540b5162?w=1200&q=80"
  );

  /* ── Content ── */
  const [blurb, setBlurb] = useState(
    tour?.blurb || "Immerse yourself in private temple visits, scenic tea plantations, and heritage stays."
  );

  /* ── Social proof ── */
  const [rating, setRating] = useState(tour?.rating ? String(tour.rating) : "4.9");
  const [reviews, setReviews] = useState(tour?.reviews ? String(tour.reviews) : "16");

  /* Auto-generate slug from title while creating */
  function slugify(text: string) {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function handleTitleChange(val: string) {
    setTitle(val);
    if (isCreating && !slug) {
      setSlug(slugify(val));
    }
  }

  /* Auto-generate eyebrow from destination */
  function handleDestinationChange(val: string) {
    setDestination(val);
    if (!eyebrow || eyebrow === `${destination} · Private Tour`) {
      setEyebrow(`${val} · Private Tour`);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !destination || !price) {
      alert("Please provide Tour Title, Destination Region, and Price.");
      return;
    }
    const ratingNum = Math.min(5, Math.max(1, Number(rating) || 4.9));
    onSave({
      title,
      slug: slug || undefined,
      eyebrow: eyebrow || `${destination} · Private Tour`,
      badge: badge || null,
      destination,
      duration: Number(duration) || 4,
      price: Number(price) || 1500,
      style,
      groupType,
      image,
      blurb,
      rating: ratingNum,
      reviews: Number(reviews) || 16,
    });
  }

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div
        className="admin-modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "760px", maxHeight: "92vh", overflowY: "auto" }}
      >
        {/* Modal Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.25rem", fontFamily: "var(--font-outfit)" }}>
            {isCreating ? "✦ Create New Tour" : `Edit Tour: ${tour?.title}`}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          {/* ── BASIC INFO ── */}
          <SectionLabel>Basic Information</SectionLabel>

          <div className="admin-form-group">
            <label>Tour Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. Hill Country & Tea Trails Explorer"
            />
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Slug (URL key)</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-generated from title"
              />
              <small style={{ color: "#9ca3af", fontSize: "11px" }}>
                Live URL: /tours/{slug || "<auto>"}
              </small>
            </div>
            <div className="admin-form-group">
              <label>Eyebrow / Subtitle</label>
              <input
                type="text"
                value={eyebrow}
                onChange={(e) => setEyebrow(e.target.value)}
                placeholder="e.g. Hill Country · Private Tour"
              />
              <small style={{ color: "#9ca3af", fontSize: "11px" }}>
                Shown above the title on the tour page
              </small>
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Badge / Label (optional)</label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="e.g. Best Seller, New, Seasonal"
              />
              <small style={{ color: "#9ca3af", fontSize: "11px" }}>
                Displayed as a ribbon on the tour card
              </small>
            </div>
            <div className="admin-form-group">
              <label>Group Type</label>
              <select value={groupType} onChange={(e) => setGroupType(e.target.value)}>
                <option value="Private">Private (solo / couple / family)</option>
                <option value="Small group">Small group (up to 8)</option>
                <option value="Shared">Shared / Join-in group</option>
              </select>
            </div>
          </div>

          {/* ── DESTINATION & ITINERARY ── */}
          <SectionLabel>Destination & Itinerary</SectionLabel>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Destination Region *</label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => handleDestinationChange(e.target.value)}
                placeholder="e.g. Hill Country, Galle Fort, Yala"
              />
            </div>
            <div className="admin-form-group">
              <label>Travel Style / Category</label>
              <select value={style} onChange={(e) => setStyle(e.target.value)}>
                <option value="Culture">Culture & Heritage</option>
                <option value="Wildlife">Wildlife & Safari</option>
                <option value="Coast">Coastal & Marine</option>
                <option value="Highlands">Tea Country & Highlands</option>
                <option value="Wellness">Ayurveda & Wellness</option>
                <option value="Adventure">Adventure & Trekking</option>
                <option value="Family">Family Friendly</option>
                <option value="Luxury">Luxury Escapes</option>
              </select>
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Duration (Days) *</label>
              <input
                type="number"
                min="1"
                max="30"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
              <small style={{ color: "#9ca3af", fontSize: "11px" }}>
                Nights = {Math.max(Number(duration) - 1, 1)}
              </small>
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
              <small style={{ color: "#9ca3af", fontSize: "11px" }}>
                Displayed as "from ${price} / person"
              </small>
            </div>
          </div>

          {/* ── MEDIA ── */}
          <SectionLabel>Hero Image</SectionLabel>

          <R2ImageUploader
            label="Tour Hero Image (Cloudflare R2 / S3)"
            value={image}
            onChange={setImage}
            aspectRatioHint="Recommended: 1200×800 landscape. Used in tour cards & detail banner."
          />

          {/* ── CONTENT ── */}
          <SectionLabel>Content & Description</SectionLabel>

          <div className="admin-form-group">
            <label>Overview / Blurb *</label>
            <textarea
              rows={4}
              required
              value={blurb}
              onChange={(e) => setBlurb(e.target.value)}
              placeholder="Describe what makes this itinerary special. What will travellers experience? What's the pace, vibe, and standout moment?"
            />
            <small style={{ color: "#9ca3af", fontSize: "11px" }}>
              Shown in the "The journey" section on the tour detail page and on tour cards.
            </small>
          </div>

          {/* ── SOCIAL PROOF ── */}
          <SectionLabel>Ratings & Social Proof</SectionLabel>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Average Rating (1.0 – 5.0)</label>
              <input
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
              />
              <small style={{ color: "#9ca3af", fontSize: "11px" }}>
                Shown as ★ {rating} on the tour page
              </small>
            </div>
            <div className="admin-form-group">
              <label>Number of Reviews</label>
              <input
                type="number"
                min="0"
                value={reviews}
                onChange={(e) => setReviews(e.target.value)}
              />
              <small style={{ color: "#9ca3af", fontSize: "11px" }}>
                Shown as ({reviews} reviews)
              </small>
            </div>
          </div>

          {/* ── LIVE PREVIEW SUMMARY ── */}
          <div style={{
            background: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
            padding: "1rem",
            marginTop: "0.5rem",
            marginBottom: "1rem",
          }}>
            <p style={{ margin: "0 0 6px", fontSize: "11px", fontWeight: 700, color: "#9ca3af", letterSpacing: "0.06em", textTransform: "uppercase" }}>
              Preview Summary
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 16px", fontSize: "13px", color: "#374151" }}>
              <span>📌 {destination || "—"}</span>
              <span>🗓 {duration || "—"} days</span>
              <span>💰 ${price || "—"} / person</span>
              <span>🏷 {style || "—"}</span>
              <span>⭐ {rating} ({reviews} reviews)</span>
              <span>👥 {groupType || "Private"}</span>
            </div>
            {image && (
              <img
                src={image}
                alt="Preview"
                style={{ marginTop: "10px", width: "100%", height: "140px", objectFit: "cover", borderRadius: "6px" }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            )}
          </div>

          {/* ── ACTIONS ── */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "0.5rem" }}>
            <button type="button" className="button button-outline" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="button button-dark" disabled={submitting}>
              {submitting ? "Saving to D1..." : isCreating ? "✦ Create Tour" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
