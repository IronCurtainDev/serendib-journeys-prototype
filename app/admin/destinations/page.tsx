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
import type { Destination } from "@/db/schema";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";
import { R2ImageUploader } from "@/components/admin/r2-image-uploader";
import { invalidateClientCache } from "@/hooks/use-cached-data";

export default function AdminDestinationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "archived">("all");
  const [page, setPage] = useState(1);
  const [editingDest, setEditingDest] = useState<Destination | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function notify(message: string, type: "success" | "error" = "success") {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4500);
  }

  async function loadDestinations() {
    setLoading(true);
    try {
      const res = await fetch("/api/destinations?includeDeleted=true");
      const data = await res.json();
      if (Array.isArray(data.destinations)) {
        setDestinations(data.destinations);
      }
    } catch (e) {
      notify("Failed to load destinations", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDestinations();
  }, []);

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
        invalidateClientCache("/api/destinations");
        notify(
          isSoftDeleted
            ? `Destination "${dest.name}" restored! Frontend updated.`
            : `Destination "${dest.name}" soft-deleted (hidden from frontend).`
        );
        await loadDestinations();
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
          invalidateClientCache("/api/destinations");
          notify(`Destination "${data.destination?.name || formData.name}" created!`);
          setIsCreating(false);
          await loadDestinations();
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
          invalidateClientCache("/api/destinations");
          notify(`Destination "${data.destination?.name || editingDest.name}" updated!`);
          setEditingDest(null);
          await loadDestinations();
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
          <h2>Destinations Workspace (Route: /admin/destinations)</h2>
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

      <div className="booking-table-wrap">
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
                  {loading ? "Loading destinations from D1..." : "No destinations matching filter."}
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
      </div>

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

          <R2ImageUploader
            label="Destination Cover Photo (Cloudflare S3 / R2)"
            value={image}
            onChange={setImage}
            aspectRatioHint="Recommended: 1200x800 scenic destination photo"
          />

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
