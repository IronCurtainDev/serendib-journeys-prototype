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
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Guide } from "@/db/schema";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";
import { R2ImageUploader } from "@/components/admin/r2-image-uploader";
import { invalidateClientCache } from "@/hooks/use-cached-data";

export default function AdminGuidesPage() {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "archived">("all");
  const [page, setPage] = useState(1);
  const [editingGuide, setEditingGuide] = useState<Guide | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function notify(message: string, type: "success" | "error" = "success") {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4500);
  }

  async function loadGuides() {
    setLoading(true);
    try {
      const res = await fetch("/api/guides?includeDeleted=true");
      const data = await res.json();
      if (Array.isArray(data.guides)) {
        setGuides(data.guides);
      }
    } catch (e) {
      notify("Failed to load guides from D1", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGuides();
  }, []);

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
        invalidateClientCache("/api/guides");
        invalidateClientCache("/api/tours");
        notify(
          isSoftDeleted
            ? `Guide "${guide.name}" restored! Reappeared on /guides.`
            : `Guide "${guide.name}" soft-deleted (hidden from frontend).`
        );
        await loadGuides();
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
          invalidateClientCache("/api/guides");
          invalidateClientCache("/api/tours");
          notify(`Guide "${data.guide?.name || formData.name}" registered in Cloudflare D1!`);
          setIsCreating(false);
          await loadGuides();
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
          invalidateClientCache("/api/guides");
          invalidateClientCache("/api/tours");
          notify(`Guide "${data.guide?.name || editingGuide.name}" updated!`);
          setEditingGuide(null);
          await loadGuides();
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
          <h2>Local Guides Workspace (Route: /admin/guides)</h2>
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

      <div className="booking-table-wrap">
        <table className="booking-table">
          <thead>
            <tr>
              <th>Guide</th>
              <th>Role &amp; Base</th>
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
                  {loading ? "Loading guides from D1..." : "No guides matching filter."}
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
      </div>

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

          <R2ImageUploader
            label="Guide Portrait Photo (Cloudflare S3 / R2)"
            value={image}
            onChange={setImage}
            aspectRatioHint="Recommended: Square or portrait avatar photo"
          />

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
