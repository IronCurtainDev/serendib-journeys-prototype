"use client";

import Link from "@/components/ui/link";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Testimonial, Tour, Guide } from "@/lib/data";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";
import { R2ImageUploader } from "@/components/admin/r2-image-uploader";
import { invalidateClientCache } from "@/hooks/use-cached-data";

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [tours, setTours] = useState<Tour[]>([]);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "featured" | "archived">("all");
  const [page, setPage] = useState(1);
  const [editingItem, setEditingItem] = useState<Testimonial | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function notify(msg: string, type: "success" | "error" = "success") {
    setNotification({ type, message: msg });
    setTimeout(() => setNotification(null), 4500);
  }

  async function loadTestimonials() {
    setLoading(true);
    try {
      const res = await fetch("/api/testimonials?includeDeleted=true");
      const data = await res.json();
      if (Array.isArray(data.testimonials)) {
        setTestimonials(data.testimonials);
      }
    } catch {
      notify("Failed to load testimonials from D1", "error");
    } finally {
      setLoading(false);
    }
  }

  async function loadCatalog() {
    try {
      const [toursRes, guidesRes] = await Promise.all([
        fetch("/api/tours?includeDeleted=true"),
        fetch("/api/guides?includeDeleted=true"),
      ]);
      const toursData = await toursRes.json();
      const guidesData = await guidesRes.json();
      if (Array.isArray(toursData.tours)) setTours(toursData.tours);
      if (Array.isArray(guidesData.guides)) setGuides(guidesData.guides);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadTestimonials();
    loadCatalog();
  }, []);

  const activeCount = testimonials.filter((t) => (t.isDeleted ?? 0) === 0).length;
  const featuredCount = testimonials.filter((t) => (t.isDeleted ?? 0) === 0 && t.isFeatured === 1).length;
  const archivedCount = testimonials.filter((t) => (t.isDeleted ?? 0) === 1).length;

  const filtered = useMemo(() => {
    return testimonials.filter((t) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.content.toLowerCase().includes(q) ||
        (t.country && t.country.toLowerCase().includes(q)) ||
        (t.tourTitle && t.tourTitle.toLowerCase().includes(q)) ||
        (t.guideName && t.guideName.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (filter === "active") return (t.isDeleted ?? 0) === 0;
      if (filter === "featured") return (t.isDeleted ?? 0) === 0 && t.isFeatured === 1;
      if (filter === "archived") return (t.isDeleted ?? 0) === 1;
      return true;
    });
  }, [testimonials, search, filter]);

  const paged = paginate(filtered, page, PAGE_SIZES.adminTable);

  async function handleToggleFeatured(item: Testimonial) {
    const nextFeatured = item.isFeatured === 1 ? 0 : 1;
    try {
      const res = await fetch("/api/testimonials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, isFeatured: nextFeatured }),
      });
      if (res.ok) {
        invalidateClientCache("/api/testimonials");
        notify(
          nextFeatured === 1
            ? `"${item.name}" highlighted on homepage showcase!`
            : `"${item.name}" removed from homepage featured list.`
        );
        await loadTestimonials();
      } else {
        notify("Failed to toggle featured status", "error");
      }
    } catch {
      notify("Network error updating testimonial", "error");
    }
  }

  async function handleSoftDelete(item: Testimonial) {
    const isRestoring = (item.isDeleted ?? 0) === 1;
    try {
      const url = `/api/testimonials?id=${item.id}${isRestoring ? "&action=restore" : ""}`;
      const res = await fetch(url, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        invalidateClientCache("/api/testimonials");
        notify(
          isRestoring
            ? `Testimonial by "${item.name}" restored!`
            : `Testimonial by "${item.name}" archived (hidden from frontend).`
        );
        await loadTestimonials();
      } else {
        notify(data.error || "Operation failed", "error");
      }
    } catch {
      notify("Network error deleting testimonial", "error");
    }
  }

  async function handlePermanentDelete(item: Testimonial) {
    if (!confirm(`Permanently remove testimonial from "${item.name}"? This cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/testimonials?id=${item.id}&action=permanent`, { method: "DELETE" });
      if (res.ok) {
        invalidateClientCache("/api/testimonials");
        notify("Testimonial permanently deleted.");
        await loadTestimonials();
      } else {
        notify("Permanent deletion failed", "error");
      }
    } catch {
      notify("Network error deleting testimonial", "error");
    }
  }

  async function handleSave(formData: Partial<Testimonial>) {
    setSubmitting(true);
    try {
      if (isCreating) {
        const res = await fetch("/api/testimonials", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (res.ok) {
          invalidateClientCache("/api/testimonials");
          notify(`Testimonial by "${formData.name}" added to Cloudflare D1!`);
          setIsCreating(false);
          await loadTestimonials();
        } else {
          notify(data.error || "Failed to create testimonial", "error");
        }
      } else if (editingItem) {
        const res = await fetch("/api/testimonials", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...formData, id: editingItem.id }),
        });
        const data = await res.json();
        if (res.ok) {
          invalidateClientCache("/api/testimonials");
          notify(`Testimonial by "${formData.name}" updated!`);
          setEditingItem(null);
          await loadTestimonials();
        } else {
          notify(data.error || "Failed to update testimonial", "error");
        }
      }
    } catch {
      notify("Network error saving testimonial", "error");
    } finally {
      setSubmitting(false);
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

      {/* Header */}
      <div className="results-head">
        <div>
          <h2>Testimonials Workspace (Route: /admin/testimonials)</h2>
          <span>
            {activeCount} active · {featuredCount} featured on homepage · {archivedCount} archived · Synced with D1 &amp; /testimonials
          </span>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <Link
            href="/testimonials"
            target="_blank"
            className="button button-outline"
            style={{ textDecoration: "none", gap: "6px" }}
          >
            <ExternalLink size={14} /> View Live Page
          </Link>
          <button
            className="button button-dark"
            onClick={() => {
              setIsCreating(true);
              setEditingItem(null);
            }}
          >
            <Plus size={16} /> Add Testimonial
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="admin-filter-bar">
        <div className="admin-search-input">
          <Search size={15} color="#9ca3af" />
          <input
            type="text"
            placeholder="Search by traveller, tour, guide, review..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="admin-tabs-pill">
          <button className={filter === "all" ? "active" : ""} onClick={() => { setFilter("all"); setPage(1); }}>
            All ({testimonials.length})
          </button>
          <button className={filter === "active" ? "active" : ""} onClick={() => { setFilter("active"); setPage(1); }}>
            Active ({activeCount})
          </button>
          <button className={filter === "featured" ? "active" : ""} onClick={() => { setFilter("featured"); setPage(1); }}>
            ★ Featured ({featuredCount})
          </button>
          <button className={filter === "archived" ? "active" : ""} onClick={() => { setFilter("archived"); setPage(1); }}>
            Archived ({archivedCount})
          </button>
        </div>
      </div>

      {/* Testimonials Table */}
      <div className="booking-table-wrap">
        <table className="booking-table">
          <thead>
            <tr>
              <th style={{ width: "24%" }}>Traveller</th>
              <th style={{ width: "34%" }}>Review &amp; Rating</th>
              <th style={{ width: "18%" }}>Journey &amp; Guide</th>
              <th style={{ width: "12%" }}>Homepage</th>
              <th style={{ width: "12%", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "2.5rem", color: "#6b7280" }}>
                  Loading testimonials from Cloudflare D1...
                </td>
              </tr>
            ) : paged.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "2.5rem", color: "#6b7280" }}>
                  No testimonials matching filter. Click &quot;Add Testimonial&quot; to add one.
                </td>
              </tr>
            ) : (
              paged.map((item) => {
                const isArchived = (item.isDeleted ?? 0) === 1;
                const initials = item.name
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join("")
                  .toUpperCase();

                return (
                  <tr key={item.id} style={{ opacity: isArchived ? 0.6 : 1 }}>
                    {/* Traveller Info */}
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        {item.avatar ? (
                          <img
                            src={item.avatar}
                            alt={item.name}
                            className="admin-thumb"
                            style={{ borderRadius: "50%" }}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80";
                            }}
                          />
                        ) : (
                          <div
                            className="admin-thumb"
                            style={{
                              borderRadius: "50%",
                              background: "var(--forest, #183B2B)",
                              color: "#fff",
                              display: "grid",
                              placeItems: "center",
                              fontWeight: 700,
                              fontSize: "13px",
                            }}
                          >
                            {initials || "TR"}
                          </div>
                        )}
                        <div>
                          <b>{item.name}</b>
                          <br />
                          <small style={{ color: "#6b7280" }}>
                            {item.country} {item.travelDate ? `· ${item.travelDate}` : ""}
                          </small>
                        </div>
                      </div>
                    </td>

                    {/* Review Rating & Content */}
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "4px", marginBottom: "3px" }}>
                        <span style={{ color: "#d97706", fontWeight: 700, fontSize: "0.85rem" }}>
                          ★ {Number(item.rating).toFixed(1)}
                        </span>
                        <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--forest, #183B2B)" }}>
                          &ldquo;{item.title}&rdquo;
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: "0.82rem",
                          color: "#4b5563",
                          lineHeight: 1.45,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {item.content}
                      </div>
                    </td>

                    {/* Journey & Guide */}
                    <td>
                      <b>{item.tourTitle || "Custom Journey"}</b>
                      {item.guideName && (
                        <>
                          <br />
                          <small style={{ color: "#6b7280" }}>Guide: {item.guideName}</small>
                        </>
                      )}
                    </td>

                    {/* Homepage Featured Toggle */}
                    <td>
                      <button
                        className="admin-action-btn"
                        onClick={() => handleToggleFeatured(item)}
                        disabled={isArchived}
                        style={{
                          cursor: isArchived ? "not-allowed" : "pointer",
                          background: item.isFeatured === 1 ? "#fef3c7" : "#fff",
                          borderColor: item.isFeatured === 1 ? "#f59e0b" : "#d1dbd4",
                          color: item.isFeatured === 1 ? "#92400e" : "#4b5563",
                          fontWeight: item.isFeatured === 1 ? 600 : 500,
                        }}
                        title="Click to toggle featured on homepage"
                      >
                        <Sparkles size={12} fill={item.isFeatured === 1 ? "currentColor" : "none"} />
                        {item.isFeatured === 1 ? "Featured" : "Standard"}
                      </button>
                    </td>

                    {/* Actions */}
                    <td>
                      <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                        <button
                          className="admin-action-btn edit"
                          onClick={() => {
                            setEditingItem(item);
                            setIsCreating(false);
                          }}
                          title="Edit Testimonial"
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          className={`admin-action-btn ${isArchived ? "restore" : "delete"}`}
                          onClick={() => handleSoftDelete(item)}
                          title={isArchived ? "Restore Testimonial" : "Archive Testimonial"}
                        >
                          {isArchived ? (
                            <>
                              <RotateCcw size={13} /> Restore
                            </>
                          ) : (
                            <>
                              <Trash2 size={13} /> Archive
                            </>
                          )}
                        </button>
                        {isArchived && (
                          <button
                            className="admin-action-btn delete"
                            onClick={() => handlePermanentDelete(item)}
                            title="Permanently remove from D1"
                          >
                            <X size={13} /> Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <ListPagination
        page={page}
        totalItems={filtered.length}
        pageSize={PAGE_SIZES.adminTable}
        onPageChange={setPage}
        label="testimonials"
      />

      {/* Add / Edit Modal */}
      {(isCreating || editingItem) && (
        <TestimonialModal
          item={editingItem}
          isCreating={isCreating}
          tours={tours}
          guides={guides}
          submitting={submitting}
          onClose={() => {
            setIsCreating(false);
            setEditingItem(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

function TestimonialModal({
  item,
  isCreating,
  tours,
  guides,
  submitting,
  onClose,
  onSave,
}: {
  item: Testimonial | null;
  isCreating: boolean;
  tours: Tour[];
  guides: Guide[];
  submitting: boolean;
  onClose: () => void;
  onSave: (data: Partial<Testimonial>) => void;
}) {
  const [name, setName] = useState(item?.name || "");
  const [country, setCountry] = useState(item?.country || "United Kingdom");
  const [avatar, setAvatar] = useState(item?.avatar || "");
  const [tourSlug, setTourSlug] = useState(item?.tourSlug || tours[0]?.slug || "");
  const [tourTitle, setTourTitle] = useState(item?.tourTitle || tours[0]?.title || "");
  const [guideName, setGuideName] = useState(item?.guideName || guides[0]?.name || "");
  const [rating, setRating] = useState(item?.rating ? String(item.rating) : "5");
  const [title, setTitle] = useState(item?.title || "");
  const [content, setContent] = useState(item?.content || "");
  const [travelDate, setTravelDate] = useState(item?.travelDate || "February 2026");
  const [isFeatured, setIsFeatured] = useState(item?.isFeatured === 1);
  const [sortOrder, setSortOrder] = useState(item?.sortOrder ? String(item.sortOrder) : "10");

  function handleTourSelect(slug: string) {
    setTourSlug(slug);
    const found = tours.find((t) => t.slug === slug);
    if (found) setTourTitle(found.title);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !title.trim() || !content.trim()) {
      alert("Please provide reviewer name, title, and review story.");
      return;
    }
    onSave({
      name: name.trim(),
      country: country.trim(),
      avatar: avatar.trim() || null,
      tourSlug: tourSlug || null,
      tourTitle: tourTitle || null,
      guideName: guideName || null,
      rating: Number(rating) || 5.0,
      title: title.trim(),
      content: content.trim(),
      travelDate: travelDate.trim(),
      isFeatured: isFeatured ? 1 : 0,
      sortOrder: Number(sortOrder) || 0,
    });
  }

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div className="admin-modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.25rem", fontFamily: "var(--font-outfit)" }}>
            {isCreating ? "Publish Guest Testimonial" : `Edit Testimonial: ${item?.name}`}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#6b7280" }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Traveller Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dr. Alistair & Clara Vance"
              />
            </div>
            <div className="admin-form-group">
              <label>Country of Origin *</label>
              <input
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. United Kingdom"
              />
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Tour / Journey Taken</label>
              <select value={tourSlug} onChange={(e) => handleTourSelect(e.target.value)}>
                <option value="">-- Custom Journey / No Tour --</option>
                {tours.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-form-group">
              <label>Assigned Local Guide</label>
              <select value={guideName} onChange={(e) => setGuideName(e.target.value)}>
                <option value="">-- No Guide Assigned --</option>
                {guides.map((g) => (
                  <option key={g.slug} value={g.name}>
                    {g.name} ({g.base})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label>Rating (1 - 5 Stars)</label>
              <select value={rating} onChange={(e) => setRating(e.target.value)}>
                <option value="5.0">★★★★★ 5.0 (Exceptional)</option>
                <option value="4.9">★★★★★ 4.9 (Outstanding)</option>
                <option value="4.8">★★★★★ 4.8 (Superb)</option>
                <option value="4.5">★★★★☆ 4.5 (Great)</option>
                <option value="4.0">★★★★☆ 4.0 (Very Good)</option>
              </select>
            </div>
            <div className="admin-form-group">
              <label>Travel Month / Date</label>
              <input
                type="text"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                placeholder="e.g. February 2026"
              />
            </div>
          </div>

          <R2ImageUploader
            label="Traveller Photo / Avatar (Cloudflare S3 / R2)"
            value={avatar}
            onChange={setAvatar}
            aspectRatioHint="Recommended: Square avatar photo"
          />

          <div className="admin-form-group">
            <label>Review Headline / Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. An unhurried masterpiece of local insight and warmth"
            />
          </div>

          <div className="admin-form-group">
            <label>Detailed Testimonial Narrative *</label>
            <textarea
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Detailed reflections on the pacing, guide, stays, and memories..."
            />
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "#f8fafc",
              padding: "0.85rem 1rem",
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              marginBottom: "1.25rem",
            }}
          >
            <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                style={{ width: "16px", height: "16px", cursor: "pointer" }}
              />
              <span>Highlight on Homepage Showcase</span>
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "0.78rem", color: "#64748b" }}>Display Priority:</span>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                style={{ width: "60px", padding: "4px 6px", borderRadius: "4px", border: "1px solid #cbd5e1", fontSize: "0.82rem" }}
              />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
            <button type="button" className="button button-outline" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="button button-dark" disabled={submitting}>
              {submitting ? "Saving to D1..." : isCreating ? "Publish Testimonial" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
