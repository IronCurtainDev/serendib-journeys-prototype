"use client";

import Link from "@/components/ui/link";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  MessageSquareQuote,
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

  // Form state
  const [formData, setFormData] = useState<Partial<Testimonial>>({
    name: "",
    country: "United Kingdom",
    avatar: "",
    tourSlug: "",
    tourTitle: "",
    guideName: "",
    rating: 5,
    title: "",
    content: "",
    travelDate: "",
    isFeatured: 0,
    sortOrder: 0,
  });

  function notify(message: string, type: "success" | "error" = "success") {
    setNotification({ type, message });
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
    } catch (e) {
      notify("Failed to load testimonials from database", "error");
    } finally {
      setLoading(false);
    }
  }

  async function loadToursAndGuides() {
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
    loadToursAndGuides();
  }, []);

  const activeCount = testimonials.filter((t) => (t.isDeleted ?? 0) === 0).length;
  const featuredCount = testimonials.filter((t) => (t.isDeleted ?? 0) === 0 && t.isFeatured === 1).length;
  const archivedCount = testimonials.filter((t) => (t.isDeleted ?? 0) === 1).length;

  const filtered = useMemo(() => {
    return testimonials.filter((t) => {
      const q = search.toLowerCase();
      const matchSearch =
        t.name.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.content.toLowerCase().includes(q) ||
        (t.country && t.country.toLowerCase().includes(q)) ||
        (t.tourTitle && t.tourTitle.toLowerCase().includes(q)) ||
        (t.guideName && t.guideName.toLowerCase().includes(q));

      if (!matchSearch) return false;

      if (filter === "active") return (t.isDeleted ?? 0) === 0;
      if (filter === "featured") return (t.isDeleted ?? 0) === 0 && t.isFeatured === 1;
      if (filter === "archived") return (t.isDeleted ?? 0) === 1;
      return true;
    });
  }, [testimonials, search, filter]);

  const paged = paginate(filtered, page, PAGE_SIZES.adminTable);

  function openCreateModal() {
    setFormData({
      name: "",
      country: "United Kingdom",
      avatar: "",
      tourSlug: tours[0]?.slug || "",
      tourTitle: tours[0]?.title || "",
      guideName: guides[0]?.name || "",
      rating: 5,
      title: "",
      content: "",
      travelDate: "March 2026",
      isFeatured: 0,
      sortOrder: (testimonials.length + 1) * 10,
    });
    setIsCreating(true);
    setEditingItem(null);
  }

  function openEditModal(item: Testimonial) {
    setFormData({
      ...item,
    });
    setEditingItem(item);
    setIsCreating(false);
  }

  function handleTourSelect(slug: string) {
    const selected = tours.find((t) => t.slug === slug);
    setFormData((prev) => ({
      ...prev,
      tourSlug: slug,
      tourTitle: selected ? selected.title : prev.tourTitle,
    }));
  }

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
            ? `"${item.name}" is now featured on the homepage showcase!`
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
    const isSoftDeleted = (item.isDeleted ?? 0) === 1;
    try {
      const url = `/api/testimonials?id=${item.id}${isSoftDeleted ? "&action=restore" : ""}`;
      const res = await fetch(url, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        invalidateClientCache("/api/testimonials");
        notify(
          isSoftDeleted
            ? `Testimonial by "${item.name}" restored!`
            : `Testimonial by "${item.name}" archived/hidden from website.`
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
    if (!confirm(`Permanently delete testimonial from "${item.name}"? This cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/testimonials?id=${item.id}&action=permanent`, { method: "DELETE" });
      if (res.ok) {
        invalidateClientCache("/api/testimonials");
        notify(`Testimonial permanently removed.`);
        await loadTestimonials();
      } else {
        notify("Permanent deletion failed", "error");
      }
    } catch {
      notify("Network error deleting testimonial", "error");
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.name?.trim() || !formData.title?.trim() || !formData.content?.trim()) {
      notify("Please provide reviewer name, title, and content.", "error");
      return;
    }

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
    <div className="admin-page-container">
      {notification && (
        <div
          className={`notification-toast ${notification.type}`}
          role="status"
          style={{
            position: "fixed",
            bottom: "2rem",
            right: "2rem",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "0.85rem 1.25rem",
            borderRadius: "8px",
            background: notification.type === "success" ? "var(--forest, #183B2B)" : "#b91c1c",
            color: "#fff",
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
            fontSize: "0.9rem",
            fontWeight: 500,
          }}
        >
          {notification.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header with Title & Action */}
      <div className="admin-page-header">
        <div>
          <p className="kicker">Client Reviews & Stories</p>
          <h1 style={{ margin: 0 }}>Traveller Testimonials</h1>
          <p style={{ color: "#66716d", margin: "0.35rem 0 0", fontSize: "0.9rem" }}>
            Curate verified guest reviews, feature standout stories on the homepage, and maintain D1 records.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <Link
            href="/testimonials"
            target="_blank"
            className="button button-outline"
            style={{ textDecoration: "none", gap: "6px" }}
          >
            <ExternalLink size={15} /> View Live Page
          </Link>
          <button
            onClick={openCreateModal}
            className="button button-sun"
            style={{ display: "flex", alignItems: "center", gap: "6px" }}
          >
            <Plus size={17} /> Add Testimonial
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="admin-filter-bar">
        <div className="admin-filter-tabs">
          <button
            className={`filter-tab ${filter === "all" ? "active" : ""}`}
            onClick={() => {
              setFilter("all");
              setPage(1);
            }}
          >
            All ({testimonials.length})
          </button>
          <button
            className={`filter-tab ${filter === "active" ? "active" : ""}`}
            onClick={() => {
              setFilter("active");
              setPage(1);
            }}
          >
            Active ({activeCount})
          </button>
          <button
            className={`filter-tab ${filter === "featured" ? "active" : ""}`}
            onClick={() => {
              setFilter("featured");
              setPage(1);
            }}
          >
            <Sparkles size={14} style={{ display: "inline", verticalAlign: "-2px" }} /> Featured ({featuredCount})
          </button>
          <button
            className={`filter-tab ${filter === "archived" ? "active" : ""}`}
            onClick={() => {
              setFilter("archived");
              setPage(1);
            }}
          >
            Archived ({archivedCount})
          </button>
        </div>

        <div className="admin-search-wrap">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search by traveller, tour, guide, review..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="admin-search-input"
          />
        </div>
      </div>

      {/* Main Testimonials Table */}
      <div className="admin-card" style={{ padding: 0, overflow: "hidden", marginTop: "1rem" }}>
        <div className="booking-table-wrap">
          <table className="booking-table">
            <thead>
              <tr>
                <th style={{ width: "24%" }}>Traveller</th>
                <th style={{ width: "32%" }}>Rating & Review</th>
                <th style={{ width: "20%" }}>Journey & Guide</th>
                <th style={{ width: "12%" }}>Homepage</th>
                <th style={{ width: "12%", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "3rem", color: "#666" }}>
                    Loading testimonials from Cloudflare D1...
                  </td>
                </tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "3rem", color: "#666" }}>
                    No testimonials matching this view. Click &quot;Add Testimonial&quot; to create one.
                  </td>
                </tr>
              ) : (
                paged.map((item) => {
                  const isArchived = (item.isDeleted ?? 0) === 1;
                  return (
                    <tr key={item.id} style={{ opacity: isArchived ? 0.6 : 1 }}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div
                            style={{
                              width: "38px",
                              height: "38px",
                              borderRadius: "50%",
                              background: "var(--forest, #183B2B)",
                              color: "#fff",
                              display: "grid",
                              placeItems: "center",
                              fontWeight: 700,
                              fontSize: "13px",
                              overflow: "hidden",
                              flexShrink: 0,
                            }}
                          >
                            {item.avatar ? (
                              <img
                                src={item.avatar}
                                alt={item.name}
                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                              />
                            ) : (
                              item.name.slice(0, 2).toUpperCase()
                            )}
                          </div>
                          <div>
                            <b style={{ color: "var(--ink, #1f2937)", display: "block", fontSize: "0.95rem" }}>
                              {item.name}
                            </b>
                            <span style={{ fontSize: "0.78rem", color: "#66716d" }}>
                              {item.country} {item.travelDate ? `· ${item.travelDate}` : ""}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "3px", marginBottom: "3px" }}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={13}
                              fill={i < Math.round(item.rating) ? "#d97706" : "none"}
                              color={i < Math.round(item.rating) ? "#d97706" : "#cbd5e1"}
                            />
                          ))}
                          <span style={{ fontSize: "0.75rem", fontWeight: 700, marginLeft: "4px", color: "#d97706" }}>
                            {Number(item.rating).toFixed(1)}
                          </span>
                        </div>
                        <div style={{ fontWeight: 600, fontSize: "0.9rem", color: "var(--forest)" }}>
                          &ldquo;{item.title}&rdquo;
                        </div>
                        <div
                          style={{
                            fontSize: "0.8rem",
                            color: "#555",
                            marginTop: "3px",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {item.content}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--ink)" }}>
                          {item.tourTitle || "Custom Private Journey"}
                        </div>
                        {item.guideName && (
                          <div style={{ fontSize: "0.78rem", color: "#66716d", marginTop: "2px" }}>
                            Guide: <b>{item.guideName}</b>
                          </div>
                        )}
                      </td>

                      <td>
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(item)}
                          disabled={isArchived}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                            padding: "4px 9px",
                            borderRadius: "14px",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            cursor: isArchived ? "not-allowed" : "pointer",
                            border: item.isFeatured === 1 ? "1px solid #f59e0b" : "1px solid #e2e8f0",
                            background: item.isFeatured === 1 ? "#fef3c7" : "#f8fafc",
                            color: item.isFeatured === 1 ? "#92400e" : "#64748b",
                            transition: "all 0.2s ease",
                          }}
                          title="Click to toggle featured on homepage"
                        >
                          <Sparkles size={13} fill={item.isFeatured === 1 ? "currentColor" : "none"} />
                          {item.isFeatured === 1 ? "Featured" : "Standard"}
                        </button>
                      </td>

                      <td style={{ textAlign: "right" }}>
                        <div style={{ display: "inline-flex", gap: "6px" }}>
                          <button
                            onClick={() => openEditModal(item)}
                            title="Edit Testimonial"
                            style={{
                              padding: "6px",
                              borderRadius: "6px",
                              border: "1px solid #e2e8f0",
                              background: "#fff",
                              color: "#1e293b",
                              cursor: "pointer",
                            }}
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            onClick={() => handleSoftDelete(item)}
                            title={isArchived ? "Restore Testimonial" : "Archive (Soft Delete)"}
                            style={{
                              padding: "6px",
                              borderRadius: "6px",
                              border: "1px solid #e2e8f0",
                              background: "#fff",
                              color: isArchived ? "#15803d" : "#b91c1c",
                              cursor: "pointer",
                            }}
                          >
                            {isArchived ? <RotateCcw size={15} /> : <Trash2 size={15} />}
                          </button>

                          {isArchived && (
                            <button
                              onClick={() => handlePermanentDelete(item)}
                              title="Permanently Delete from Database"
                              style={{
                                padding: "6px",
                                borderRadius: "6px",
                                border: "1px solid #fecaca",
                                background: "#fee2e2",
                                color: "#b91c1c",
                                cursor: "pointer",
                              }}
                            >
                              <X size={15} />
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
      </div>

      {/* Modal Dialog for Add / Edit */}
      {(isCreating || editingItem) && (
        <div
          className="admin-modal-overlay"
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
        >
          <div
            className="admin-modal-content"
            style={{
              background: "#fff",
              borderRadius: "14px",
              width: "100%",
              maxWidth: "680px",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              padding: "2rem",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #e2e8f0",
                paddingBottom: "1rem",
                marginBottom: "1.5rem",
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: "1.35rem", color: "var(--forest, #183B2B)" }}>
                  {isCreating ? "Add Guest Testimonial" : "Edit Testimonial"}
                </h2>
                <p style={{ margin: "0.25rem 0 0", color: "#66716d", fontSize: "0.85rem" }}>
                  Save traveller story to Cloudflare D1 with automatic edge cache invalidation.
                </p>
              </div>
              <button
                onClick={() => {
                  setIsCreating(false);
                  setEditingItem(null);
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#64748b",
                  cursor: "pointer",
                  padding: "4px",
                }}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {/* Row 1: Reviewer Name & Country */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    Traveller / Group Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name || ""}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Sarah & Oliver Wood"
                    className="select-control"
                    style={{ width: "100%" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    Country of Origin *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.country || ""}
                    onChange={(e) => setFormData((prev) => ({ ...prev, country: e.target.value }))}
                    placeholder="e.g. United Kingdom"
                    className="select-control"
                    style={{ width: "100%" }}
                  />
                </div>
              </div>

              {/* Row 2: Tour selection & Guide */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    Tour / Journey Taken
                  </label>
                  <select
                    value={formData.tourSlug || ""}
                    onChange={(e) => handleTourSelect(e.target.value)}
                    className="select-control"
                    style={{ width: "100%" }}
                  >
                    <option value="">-- Select Tour (optional) --</option>
                    {tours.map((t) => (
                      <option key={t.slug} value={t.slug}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    Local Guide (optional)
                  </label>
                  <select
                    value={formData.guideName || ""}
                    onChange={(e) => setFormData((prev) => ({ ...prev, guideName: e.target.value }))}
                    className="select-control"
                    style={{ width: "100%" }}
                  >
                    <option value="">-- Select Guide (optional) --</option>
                    {guides.map((g) => (
                      <option key={g.slug} value={g.name}>
                        {g.name} ({g.base})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: Rating & Travel Date */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    Star Rating (1 - 5)
                  </label>
                  <select
                    value={formData.rating || 5}
                    onChange={(e) => setFormData((prev) => ({ ...prev, rating: Number(e.target.value) }))}
                    className="select-control"
                    style={{ width: "100%" }}
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ 5.0 (Exceptional)</option>
                    <option value={4.8}>⭐⭐⭐⭐⭐ 4.8 (Outstanding)</option>
                    <option value={4.5}>⭐⭐⭐⭐☆ 4.5 (Great)</option>
                    <option value={4}>⭐⭐⭐⭐☆ 4.0 (Very Good)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    Travel Month / Date
                  </label>
                  <input
                    type="text"
                    value={formData.travelDate || ""}
                    onChange={(e) => setFormData((prev) => ({ ...prev, travelDate: e.target.value }))}
                    placeholder="e.g. February 2026"
                    className="select-control"
                    style={{ width: "100%" }}
                  />
                </div>
              </div>

              {/* Avatar R2 Uploader */}
              <R2ImageUploader
                label="Traveller Photo / Avatar (R2 or URL)"
                value={formData.avatar || ""}
                onChange={(url) => setFormData((prev) => ({ ...prev, avatar: url }))}
                aspectRatioHint="Square portrait photo (e.g. 300x300)"
              />

              {/* Review Title */}
              <div>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                  Review Headline / Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. An unhurried masterpiece of local insight"
                  className="select-control"
                  style={{ width: "100%" }}
                />
              </div>

              {/* Review Body */}
              <div>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                  Testimonial Narrative *
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.content || ""}
                  onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
                  placeholder="Describe the guest's experiences, highlights, and guidance..."
                  className="select-control"
                  style={{ width: "100%", height: "auto", resize: "vertical", padding: "0.75rem" }}
                />
              </div>

              {/* Featured & Sort Order */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f8fafc", padding: "1rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={formData.isFeatured === 1}
                    onChange={(e) => setFormData((prev) => ({ ...prev, isFeatured: e.target.checked ? 1 : 0 }))}
                    style={{ width: "18px", height: "18px", cursor: "pointer" }}
                  />
                  <span>Feature on Homepage Showcase</span>
                </label>

                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Display Priority:</span>
                  <input
                    type="number"
                    value={formData.sortOrder ?? 0}
                    onChange={(e) => setFormData((prev) => ({ ...prev, sortOrder: Number(e.target.value) }))}
                    style={{ width: "65px", padding: "4px 8px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.85rem" }}
                  />
                </div>
              </div>

              {/* Modal Buttons */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1rem" }}>
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setEditingItem(null);
                  }}
                  className="button button-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="button button-sun"
                  style={{ display: "flex", alignItems: "center", gap: "6px" }}
                >
                  {submitting ? "Saving to D1..." : isCreating ? "Publish Testimonial" : "Update Testimonial"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
