"use client";

import Link from "@/components/ui/link";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Images,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Destination, Tour } from "@/db/schema";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";
import { R2ImageUploader } from "@/components/admin/r2-image-uploader";

/* ─── JSON helpers ─── */
function parseJsonArr(val: unknown): string[] {
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === "string") {
    try { return (JSON.parse(val) as string[]).filter(Boolean); } catch { return []; }
  }
  return [];
}

export default function AdminToursPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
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
      if (Array.isArray(data.tours)) setTours(data.tours);
    } catch { notify("Failed to load tours from D1", "error"); }
    finally { setLoading(false); }
  }

  async function loadDestinations() {
    try {
      const res = await fetch("/api/destinations");
      const data = await res.json();
      if (Array.isArray(data.destinations)) setDestinations(data.destinations);
    } catch { /* silently ignore — destinations picker will just be empty */ }
  }

  useEffect(() => {
    loadTours();
    loadDestinations();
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
        notify(isSoftDeleted
          ? `Tour "${tour.title}" restored!`
          : `Tour "${tour.title}" soft-deleted (hidden from frontend).`);
        await loadTours();
      } else {
        notify(data.error || "Operation failed", "error");
      }
    } catch { notify("Network error updating tour status", "error"); }
  }

  async function handleSaveTour(formData: Partial<Tour> & { gallery?: string[]; destinationSlugs?: string[] }) {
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
          notify(`Tour "${data.tour?.title || formData.title}" created in Cloudflare D1!`);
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
    } catch { notify("Network error saving tour", "error"); }
    finally { setSubmitting(false); }
  }

  return (
    <div className="admin-card">
      {notification && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "1.25rem",
          background: notification.type === "success" ? "#ecfdf5" : "#fef2f2",
          border: `1px solid ${notification.type === "success" ? "#a7f3d0" : "#fecaca"}`,
          color: notification.type === "success" ? "#065f46" : "#991b1b",
          fontSize: "14px", fontWeight: 500,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {notification.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", padding: 0 }}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="results-head">
        <div>
          <h2>Tours Management (Route: /admin/tours)</h2>
          <span>{activeCount} active · {archivedCount} soft-deleted · Live synchronized with frontend</span>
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

      <div className="admin-filter-bar">
        <div className="admin-search-input">
          <Search size={15} color="#9ca3af" />
          <input
            type="text"
            placeholder="Search tours by title, destination or slug..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="admin-tabs-pill">
          <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>All ({tours.length})</button>
          <button className={filter === "active" ? "active" : ""} onClick={() => setFilter("active")}>Active ({activeCount})</button>
          <button className={filter === "archived" ? "active" : ""} onClick={() => setFilter("archived")}>Archived ({archivedCount})</button>
        </div>
      </div>

      <table className="booking-table">
        <thead>
          <tr>
            <th>Tour</th>
            <th>Destination</th>
            <th>Duration</th>
            <th>Price</th>
            <th>Gallery</th>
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
            pagedTours.map((tour) => {
              const galleryCount = parseJsonArr((tour as any).gallery).length;
              return (
                <tr key={tour.id} style={{ opacity: tour.isDeleted === 1 ? 0.65 : 1 }}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <img src={tour.image} alt={tour.title} className="admin-thumb"
                        onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=300&q=80"; }} />
                      <div>
                        <b>{tour.title}</b><br />
                        <small style={{ color: "#6b7280" }}>/{tour.slug}{tour.badge ? ` · 🏷 ${tour.badge}` : ""}</small>
                      </div>
                    </div>
                  </td>
                  <td>{tour.destination}</td>
                  <td>{tour.duration} days</td>
                  <td><b>${tour.price.toLocaleString()}</b></td>
                  <td>
                    <span style={{ display: "flex", alignItems: "center", gap: "4px", color: galleryCount > 0 ? "#059669" : "#9ca3af", fontSize: "13px" }}>
                      <Images size={13} />
                      {galleryCount > 0 ? `${galleryCount + 1} photos` : "Hero only"}
                    </span>
                  </td>
                  <td>
                    <span className={`status ${tour.isDeleted === 1 ? "archived" : "active"}`}>
                      {tour.isDeleted === 1 ? "Archived" : "Active / Live"}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                      {tour.isDeleted === 0 && (
                        <Link href={`/tours/${tour.slug}`} target="_blank" className="admin-action-btn" title="View on live website">
                          <ExternalLink size={13} /> View
                        </Link>
                      )}
                      <button className="admin-action-btn edit" onClick={() => setEditingTour(tour)} title="Edit Tour">
                        <Pencil size={13} /> Edit
                      </button>
                      <button
                        className={`admin-action-btn ${tour.isDeleted === 1 ? "restore" : "delete"}`}
                        onClick={() => handleSoftDelete(tour)}
                        title={tour.isDeleted === 1 ? "Restore" : "Soft Delete"}
                      >
                        {tour.isDeleted === 1 ? <><RotateCcw size={13} /> Restore</> : <><Trash2 size={13} /> Soft Delete</>}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      <ListPagination page={page} totalItems={filtered.length} pageSize={PAGE_SIZES.adminTable} onPageChange={setPage} label="tours" />

      {(isCreating || editingTour) && (
        <TourModal
          tour={editingTour}
          isCreating={isCreating}
          submitting={submitting}
          destinations={destinations}
          onClose={() => { setIsCreating(false); setEditingTour(null); }}
          onSave={handleSaveTour}
        />
      )}
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase",
      color: "#9ca3af", padding: "1rem 0 0.4rem", borderBottom: "1px solid #f0f0f0", marginBottom: "0.75rem",
    }}>{children}</div>
  );
}

/* ─── Gallery Manager: add / remove / reorder images ─── */
function GalleryManager({ images, onChange }: { images: string[]; onChange: (imgs: string[]) => void }) {
  const [addingUrl, setAddingUrl] = useState("");
  const [useUploader, setUseUploader] = useState(false);
  const [uploaderValue, setUploaderValue] = useState("");

  function remove(idx: number) { onChange(images.filter((_, i) => i !== idx)); }
  function moveUp(idx: number) {
    if (idx === 0) return;
    const next = [...images];
    [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
    onChange(next);
  }

  function addByUrl() {
    const url = addingUrl.trim();
    if (!url || images.includes(url)) return;
    onChange([...images, url]);
    setAddingUrl("");
  }

  function addByUpload() {
    const url = uploaderValue.trim();
    if (!url || images.includes(url)) return;
    onChange([...images, url]);
    setUploaderValue("");
    setUseUploader(false);
  }

  return (
    <div>
      {/* Existing gallery items */}
      {images.length === 0 ? (
        <p style={{ color: "#9ca3af", fontSize: "13px", margin: "0 0 0.75rem" }}>
          No gallery photos yet. Add photos below to display a full carousel on the tour page.
        </p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "8px", marginBottom: "0.75rem" }}>
          {images.map((src, idx) => (
            <div key={src} style={{ position: "relative", borderRadius: "8px", overflow: "hidden", border: "1px solid #e5e7eb" }}>
              <img src={src} alt="" style={{ width: "100%", height: "90px", objectFit: "cover", display: "block" }}
                onError={(e) => { (e.target as HTMLImageElement).style.opacity = "0.3"; }} />
              <div style={{ position: "absolute", top: "4px", right: "4px", display: "flex", gap: "3px" }}>
                {idx > 0 && (
                  <button type="button" onClick={() => moveUp(idx)}
                    style={{ background: "rgba(0,0,0,0.55)", color: "#fff", border: "none", borderRadius: "4px", padding: "2px 5px", cursor: "pointer", fontSize: "11px" }}>
                    ↑
                  </button>
                )}
                <button type="button" onClick={() => remove(idx)}
                  style={{ background: "rgba(220,38,38,0.8)", color: "#fff", border: "none", borderRadius: "4px", padding: "2px 5px", cursor: "pointer", fontSize: "11px" }}>
                  ✕
                </button>
              </div>
              <div style={{ padding: "3px 5px", fontSize: "10px", color: "#6b7280", background: "#f9fafb" }}>
                Photo {idx + 1}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add via URL */}
      {!useUploader && (
        <div style={{ display: "flex", gap: "6px", marginBottom: "6px" }}>
          <input
            type="url"
            value={addingUrl}
            onChange={(e) => setAddingUrl(e.target.value)}
            placeholder="Paste image URL to add to gallery..."
            style={{ flex: 1, padding: "8px 10px", borderRadius: "6px", border: "1px solid #d1d5db", fontSize: "13px" }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addByUrl(); } }}
          />
          <button type="button" onClick={addByUrl}
            style={{ padding: "8px 14px", background: "#1a1a1a", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: 600 }}>
            <Plus size={13} style={{ display: "inline" }} /> Add
          </button>
          <button type="button" onClick={() => setUseUploader(true)}
            style={{ padding: "8px 14px", background: "#f3f4f6", color: "#374151", border: "1px solid #e5e7eb", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }}>
            Upload R2
          </button>
        </div>
      )}

      {/* Add via R2 upload */}
      {useUploader && (
        <div style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "12px", marginBottom: "6px" }}>
          <R2ImageUploader
            label="Upload gallery photo to Cloudflare R2"
            value={uploaderValue}
            onChange={setUploaderValue}
            aspectRatioHint="Landscape photos work best (1200×800)"
          />
          <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
            <button type="button" onClick={addByUpload}
              style={{ padding: "7px 14px", background: "#1a1a1a", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: 600 }}>
              Add to Gallery
            </button>
            <button type="button" onClick={() => { setUseUploader(false); setUploaderValue(""); }}
              style={{ padding: "7px 14px", background: "#f3f4f6", color: "#374151", border: "1px solid #e5e7eb", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <small style={{ color: "#9ca3af", fontSize: "11px" }}>
        {images.length} gallery photo{images.length !== 1 ? "s" : ""} · Hero image is always shown first in the carousel
      </small>
    </div>
  );
}

/* ─── Destinations Multi-Select ─── */
function DestinationsSelector({
  allDestinations,
  selected,
  onChange,
}: {
  allDestinations: Destination[];
  selected: string[];
  onChange: (slugs: string[]) => void;
}) {
  function toggle(slug: string) {
    onChange(selected.includes(slug) ? selected.filter((s) => s !== slug) : [...selected, slug]);
  }

  if (allDestinations.length === 0) {
    return (
      <p style={{ color: "#9ca3af", fontSize: "13px", margin: 0 }}>
        No destinations found. Add destinations in{" "}
        <a href="/admin/destinations" target="_blank" style={{ color: "#059669" }}>/admin/destinations</a> first.
      </p>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        {allDestinations.filter((d) => d.isDeleted === 0).map((d) => {
          const isSelected = selected.includes(d.slug);
          return (
            <button
              key={d.slug}
              type="button"
              onClick={() => toggle(d.slug)}
              style={{
                display: "flex", alignItems: "center", gap: "6px",
                padding: "6px 12px", borderRadius: "99px", cursor: "pointer",
                border: `2px solid ${isSelected ? "#059669" : "#e5e7eb"}`,
                background: isSelected ? "#ecfdf5" : "#f9fafb",
                color: isSelected ? "#065f46" : "#6b7280",
                fontSize: "13px", fontWeight: isSelected ? 600 : 400,
                transition: "all 0.15s",
              }}
            >
              {isSelected && <span>✓</span>}
              {d.name}
            </button>
          );
        })}
      </div>
      {selected.length > 0 && (
        <small style={{ color: "#6b7280", fontSize: "11px", marginTop: "6px", display: "block" }}>
          Selected: {selected.join(", ")}
        </small>
      )}
    </div>
  );
}

/* ─── Full Tour Create / Edit Modal ─── */
function TourModal({
  tour,
  isCreating,
  submitting,
  destinations,
  onClose,
  onSave,
}: {
  tour: Tour | null;
  isCreating: boolean;
  submitting: boolean;
  destinations: Destination[];
  onClose: () => void;
  onSave: (data: Partial<Tour> & { gallery?: string[]; destinationSlugs?: string[] }) => void;
}) {
  const [title, setTitle] = useState(tour?.title || "");
  const [slug, setSlug] = useState(tour?.slug || "");
  const [eyebrow, setEyebrow] = useState(tour?.eyebrow || "");
  const [badge, setBadge] = useState(tour?.badge || "");
  const [destination, setDestination] = useState(tour?.destination || "");
  const [destinationSlugs, setDestinationSlugs] = useState<string[]>(
    () => parseJsonArr((tour as any)?.destinationSlugs)
  );
  const [duration, setDuration] = useState(tour?.duration ? String(tour.duration) : "4");
  const [price, setPrice] = useState(tour?.price ? String(tour.price) : "1650");
  const [style, setStyle] = useState(tour?.style || "Culture");
  const [groupType, setGroupType] = useState(tour?.groupType || "Private");
  const [image, setImage] = useState(tour?.image || "https://images.unsplash.com/photo-1546708973-b339540b5162?w=1200&q=80");
  const [gallery, setGallery] = useState<string[]>(() => parseJsonArr((tour as any)?.gallery));
  const [blurb, setBlurb] = useState(tour?.blurb || "");
  const [rating, setRating] = useState(tour?.rating ? String(tour.rating) : "4.9");
  const [reviews, setReviews] = useState(tour?.reviews ? String(tour.reviews) : "16");

  function toSlug(text: string) {
    return text.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function handleTitleChange(val: string) {
    setTitle(val);
    if (isCreating) setSlug(toSlug(val));
  }

  function handleDestinationChange(val: string) {
    setDestination(val);
    if (!eyebrow || eyebrow === `${destination} · Private Tour`) setEyebrow(`${val} · Private Tour`);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !destination || !price) {
      alert("Please provide Tour Title, Destination, and Price.");
      return;
    }
    onSave({
      title, slug: slug || undefined,
      eyebrow: eyebrow || `${destination} · Private Tour`,
      badge: badge || null,
      destination,
      destinationSlugs,
      duration: Number(duration) || 4,
      price: Number(price) || 1500,
      style, groupType, image, gallery, blurb,
      rating: Math.min(5, Math.max(1, Number(rating) || 4.9)),
      reviews: Number(reviews) || 16,
    });
  }

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div className="admin-modal-content" onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "780px", maxHeight: "92vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.2rem", fontFamily: "var(--font-outfit)" }}>
            {isCreating ? "✦ Create New Tour" : `Edit Tour: ${tour?.title}`}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <SectionLabel>Basic Information</SectionLabel>

          <div className="admin-form-group">
            <label>Tour Title *</label>
            <input type="text" required value={title} onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. Wild South Safari Escape" />
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Slug (URL key)</label>
              <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated" />
              <small style={{ color: "#9ca3af", fontSize: "11px" }}>Live URL: /tours/{slug || "<auto>"}</small>
            </div>
            <div className="admin-form-group">
              <label>Eyebrow / Subtitle</label>
              <input type="text" value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} placeholder="e.g. Wildlife · Coast" />
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Badge (optional)</label>
              <input type="text" value={badge} onChange={(e) => setBadge(e.target.value)} placeholder="e.g. Best Seller, New" />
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

          <SectionLabel>Destination & Itinerary</SectionLabel>

          <div className="admin-form-group">
            <label>Destination Label *</label>
            <input type="text" required value={destination} onChange={(e) => handleDestinationChange(e.target.value)}
              placeholder="e.g. Yala & Tangalle, Kandy to Ella" />
            <small style={{ color: "#9ca3af", fontSize: "11px" }}>Displayed on the tour card and detail page as the location text</small>
          </div>

          <div className="admin-form-group">
            <label>Link to Destinations (select all that apply)</label>
            <DestinationsSelector
              allDestinations={destinations}
              selected={destinationSlugs}
              onChange={setDestinationSlugs}
            />
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Travel Style</label>
              <select value={style} onChange={(e) => setStyle(e.target.value)}>
                <option value="Culture">Culture & Heritage</option>
                <option value="Wildlife">Wildlife & Safari</option>
                <option value="Coast">Coastal & Marine</option>
                <option value="Highlands">Tea Country & Highlands</option>
                <option value="Wellness">Ayurveda & Wellness</option>
                <option value="Adventure">Adventure & Trekking</option>
                <option value="Family">Family Friendly</option>
                <option value="Luxury">Luxury Escapes</option>
                <option value="Nature">Nature & Hiking</option>
                <option value="Food">Food & Culture</option>
                <option value="Beach">Beach & Lagoon</option>
              </select>
            </div>
            <div className="admin-form-group">
              <label>Duration (days) *</label>
              <input type="number" min="1" max="30" required value={duration} onChange={(e) => setDuration(e.target.value)} />
              <small style={{ color: "#9ca3af", fontSize: "11px" }}>= {Math.max(Number(duration) - 1, 1)} nights</small>
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Starting Price (USD $) *</label>
              <input type="number" min="50" required value={price} onChange={(e) => setPrice(e.target.value)} />
              <small style={{ color: "#9ca3af", fontSize: "11px" }}>Shown as "from ${price} / person"</small>
            </div>
            <div className="admin-form-group">
              <label>Rating (1–5)</label>
              <input type="number" min="1" max="5" step="0.1" value={rating} onChange={(e) => setRating(e.target.value)} />
            </div>
          </div>

          <div className="admin-form-group" style={{ maxWidth: "200px" }}>
            <label>Review Count</label>
            <input type="number" min="0" value={reviews} onChange={(e) => setReviews(e.target.value)} />
          </div>

          <SectionLabel>Hero Image</SectionLabel>

          <R2ImageUploader
            label="Tour Hero Image (Cloudflare R2 — shown on cards & banner)"
            value={image}
            onChange={setImage}
            aspectRatioHint="Recommended: 1200×800 landscape. This is the main card/banner photo."
          />

          <SectionLabel>Gallery Photos (carousel on tour detail page)</SectionLabel>

          <GalleryManager images={gallery} onChange={setGallery} />

          <SectionLabel>Description</SectionLabel>

          <div className="admin-form-group">
            <label>Overview / Blurb *</label>
            <textarea rows={4} required value={blurb} onChange={(e) => setBlurb(e.target.value)}
              placeholder="Describe what makes this itinerary special..." />
          </div>

          {/* Preview */}
          <div style={{
            background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "10px",
            padding: "1rem", marginTop: "0.5rem",
          }}>
            <p style={{ margin: "0 0 6px", fontSize: "11px", fontWeight: 700, color: "#9ca3af", letterSpacing: "0.06em", textTransform: "uppercase" }}>Preview</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 16px", fontSize: "13px", color: "#374151" }}>
              <span>📌 {destination || "—"}</span>
              <span>🗓 {duration} days</span>
              <span>💰 ${price} / person</span>
              <span>🏷 {style}</span>
              <span>⭐ {rating} ({reviews} reviews)</span>
              <span>🖼 {gallery.length + 1} photo{gallery.length + 1 !== 1 ? "s" : ""} total</span>
            </div>
            {image && (
              <img src={image} alt="Preview" style={{ marginTop: "10px", width: "100%", height: "120px", objectFit: "cover", borderRadius: "6px" }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "1rem" }}>
            <button type="button" className="button button-outline" onClick={onClose} disabled={submitting}>Cancel</button>
            <button type="submit" className="button button-dark" disabled={submitting}>
              {submitting ? "Saving to D1..." : isCreating ? "✦ Create Tour" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
