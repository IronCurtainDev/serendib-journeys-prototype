"use client";

import Link from "@/components/ui/link";
import {
  AlertCircle, CheckCircle2, ExternalLink, Images,
  Pencil, Plus, RefreshCw, RotateCcw, Search, Trash2, X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Destination, Guide, Tour } from "@/db/schema";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";
import { R2ImageUploader } from "@/components/admin/r2-image-uploader";
import { invalidateClientCache } from "@/hooks/use-cached-data";

function parseJsonArr(val: unknown): string[] {
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === "string") { try { return (JSON.parse(val) as string[]).filter(Boolean); } catch { return []; } }
  return [];
}
function parseJsonAny(val: unknown, fallback: any = []): any {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") { try { return JSON.parse(val); } catch { return fallback; } }
  return fallback;
}

export default function AdminToursPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [allGuides, setAllGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "archived">("all");
  const [page, setPage] = useState(1);
  const [editingTour, setEditingTour] = useState<Tour | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function notify(msg: string, type: "success" | "error" = "success") {
    setNotification({ type, message: msg });
    setTimeout(() => setNotification(null), 4500);
  }

  async function loadTours() {
    setLoading(true);
    try {
      const res = await fetch("/api/tours?includeDeleted=true");
      const data = await res.json();
      if (Array.isArray(data.tours)) setTours(data.tours);
    } catch { notify("Failed to load tours", "error"); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    loadTours();
    fetch("/api/destinations").then(r => r.json()).then(d => { if (Array.isArray(d.destinations)) setDestinations(d.destinations); }).catch(() => {});
    fetch("/api/guides").then(r => r.json()).then(d => { if (Array.isArray(d.guides)) setAllGuides(d.guides); }).catch(() => {});
  }, []);

  const activeCount = tours.filter(t => t.isDeleted === 0).length;
  const archivedCount = tours.filter(t => t.isDeleted === 1).length;
  const filtered = useMemo(() => tours.filter(t => {
    const q = search.toLowerCase();
    const match = t.title.toLowerCase().includes(q) || t.destination.toLowerCase().includes(q) || t.slug.toLowerCase().includes(q);
    if (!match) return false;
    if (filter === "active") return t.isDeleted === 0;
    if (filter === "archived") return t.isDeleted === 1;
    return true;
  }), [tours, search, filter]);
  const paged = paginate(filtered, page, PAGE_SIZES.adminTable);

  async function handleSoftDelete(tour: Tour) {
    const restore = tour.isDeleted === 1;
    try {
      const res = await fetch(`/api/tours?id=${tour.id}${restore ? "&action=restore" : ""}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        invalidateClientCache("/api/tours");
        notify(restore ? `"${tour.title}" restored!` : `"${tour.title}" soft-deleted.`);
        await loadTours();
      }
      else notify(data.error || "Failed", "error");
    } catch { notify("Network error", "error"); }
  }

  async function handleSave(formData: any) {
    setSubmitting(true);
    try {
      const method = isCreating ? "POST" : "PUT";
      const body = isCreating ? formData : { ...formData, id: editingTour!.id };
      const res = await fetch("/api/tours", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (res.ok) {
        invalidateClientCache("/api/tours");
        notify(`Tour "${data.tour?.title || formData.title}" ${isCreating ? "created" : "updated"} in D1!`);
        setIsCreating(false); setEditingTour(null); await loadTours();
      } else notify(data.error || "Failed to save", "error");
    } catch { notify("Network error", "error"); }
    finally { setSubmitting(false); }
  }

  return (
    <div className="admin-card">
      {notification && (
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0.75rem 1rem", borderRadius:"8px", marginBottom:"1.25rem", background: notification.type==="success"?"#ecfdf5":"#fef2f2", border:`1px solid ${notification.type==="success"?"#a7f3d0":"#fecaca"}`, color: notification.type==="success"?"#065f46":"#991b1b", fontSize:"14px", fontWeight:500 }}>
          <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
            {notification.type==="success" ? <CheckCircle2 size={18}/> : <AlertCircle size={18}/>}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} style={{ background:"none", border:"none", cursor:"pointer", color:"inherit", padding:0 }}><X size={16}/></button>
        </div>
      )}
      <div className="results-head">
        <div><h2>Tours Management</h2><span>{activeCount} active · {archivedCount} archived · Synced with frontend</span></div>
        <div style={{ display:"flex", gap:"8px" }}>
          <button className="button button-outline" onClick={loadTours}><RefreshCw size={15}/> Refresh</button>
          <button className="button button-dark" onClick={() => setIsCreating(true)}><Plus size={16}/> Add Tour</button>
        </div>
      </div>
      <div className="admin-filter-bar">
        <div className="admin-search-input">
          <Search size={15} color="#9ca3af"/>
          <input type="text" placeholder="Search by title, destination or slug..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}/>
        </div>
        <div className="admin-tabs-pill">
          <button className={filter==="all"?"active":""} onClick={() => setFilter("all")}>All ({tours.length})</button>
          <button className={filter==="active"?"active":""} onClick={() => setFilter("active")}>Active ({activeCount})</button>
          <button className={filter==="archived"?"active":""} onClick={() => setFilter("archived")}>Archived ({archivedCount})</button>
        </div>
      </div>
      <div className="booking-table-wrap">
        <table className="booking-table">
          <thead><tr><th>Tour</th><th>Destination</th><th>Duration</th><th>Price</th><th>Gallery</th><th>Status</th><th style={{ textAlign:"right" }}>Actions</th></tr></thead>
          <tbody>
            {paged.length===0 ? (
              <tr><td colSpan={7} style={{ textAlign:"center", padding:"2.5rem", color:"#6b7280" }}>{loading?"Loading from D1...":"No tours found."}</td></tr>
            ) : paged.map(tour => {
              const galleryCount = parseJsonArr((tour as any).gallery).length;
              return (
                <tr key={tour.id} style={{ opacity: tour.isDeleted===1?0.65:1 }}>
                  <td>
                    <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                      <img src={tour.image} alt={tour.title} className="admin-thumb" onError={e => { (e.target as HTMLImageElement).src="https://images.unsplash.com/photo-1578632767115-351597cf2477?w=300&q=80"; }}/>
                      <div><b>{tour.title}</b><br/><small style={{ color:"#6b7280" }}>/{tour.slug}{tour.badge?` · 🏷 ${tour.badge}`:""}</small></div>
                    </div>
                  </td>
                  <td>{tour.destination}</td>
                  <td>{tour.duration} days</td>
                  <td><b>${tour.price.toLocaleString()}</b></td>
                  <td><span style={{ display:"flex", alignItems:"center", gap:"4px", color: galleryCount>0?"#059669":"#9ca3af", fontSize:"13px" }}><Images size={13}/>{galleryCount>0?`${galleryCount+1} photos`:"Hero only"}</span></td>
                  <td><span className={`status ${tour.isDeleted===1?"archived":"active"}`}>{tour.isDeleted===1?"Archived":"Active"}</span></td>
                  <td>
                    <div style={{ display:"flex", gap:"6px", justifyContent:"flex-end" }}>
                      {tour.isDeleted===0 && <Link href={`/tours/${tour.slug}`} target="_blank" className="admin-action-btn"><ExternalLink size={13}/> View</Link>}
                      <button className="admin-action-btn edit" onClick={() => setEditingTour(tour)}><Pencil size={13}/> Edit</button>
                      <button className={`admin-action-btn ${tour.isDeleted===1?"restore":"delete"}`} onClick={() => handleSoftDelete(tour)}>
                        {tour.isDeleted===1?<><RotateCcw size={13}/> Restore</>:<><Trash2 size={13}/> Delete</>}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ListPagination page={page} totalItems={filtered.length} pageSize={PAGE_SIZES.adminTable} onPageChange={setPage} label="tours"/>
      {(isCreating || editingTour) && (
        <TourModal tour={editingTour} isCreating={isCreating} submitting={submitting} destinations={destinations} allGuides={allGuides}
          onClose={() => { setIsCreating(false); setEditingTour(null); }} onSave={handleSave}/>
      )}
    </div>
  );
}

/* ── helpers ── */
function SL({ children }: { children: React.ReactNode }) {
  return <div style={{ fontSize:"11px", fontWeight:700, letterSpacing:"0.08em", textTransform:"uppercase", color:"#9ca3af", padding:"1rem 0 0.4rem", borderBottom:"1px solid #f0f0f0", marginBottom:"0.75rem" }}>{children}</div>;
}

function TagList({ items, onChange, placeholder }: { items: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [draft, setDraft] = useState("");
  function add() { const v = draft.trim(); if (v && !items.includes(v)) { onChange([...items, v]); setDraft(""); } }
  return (
    <div>
      <div style={{ display:"flex", flexWrap:"wrap", gap:"6px", marginBottom:"8px" }}>
        {items.map((item, i) => (
          <span key={i} style={{ display:"inline-flex", alignItems:"center", gap:"4px", background:"#f3f4f6", border:"1px solid #e5e7eb", borderRadius:"99px", padding:"3px 10px", fontSize:"13px" }}>
            {item}
            <button type="button" onClick={() => onChange(items.filter((_, j) => j!==i))} style={{ background:"none", border:"none", cursor:"pointer", color:"#9ca3af", lineHeight:1, padding:0, fontSize:"14px" }}>×</button>
          </span>
        ))}
      </div>
      <div style={{ display:"flex", gap:"6px" }}>
        <input value={draft} onChange={e => setDraft(e.target.value)} placeholder={placeholder}
          onKeyDown={e => { if (e.key==="Enter") { e.preventDefault(); add(); } }}
          style={{ flex:1, padding:"7px 10px", borderRadius:"6px", border:"1px solid #d1d5db", fontSize:"13px" }}/>
        <button type="button" onClick={add} style={{ padding:"7px 12px", background:"#1a1a1a", color:"#fff", border:"none", borderRadius:"6px", cursor:"pointer", fontSize:"13px" }}>+ Add</button>
      </div>
    </div>
  );
}

type ItinDay = { day: string; title: string; location: string; description: string };

function ItineraryBuilder({ days, onChange }: { days: ItinDay[]; onChange: (d: ItinDay[]) => void }) {
  function add() { onChange([...days, { day: `Day ${days.length + 1}`, title: "", location: "", description: "" }]); }
  function remove(i: number) { onChange(days.filter((_, j) => j !== i)); }
  function update(i: number, field: keyof ItinDay, val: string) {
    const next = days.map((d, j) => j === i ? { ...d, [field]: val } : d);
    onChange(next);
  }
  return (
    <div>
      {days.map((d, i) => (
        <div key={i} style={{ border:"1px solid #e5e7eb", borderRadius:"8px", padding:"12px", marginBottom:"8px", background:"#fafafa" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"8px" }}>
            <b style={{ fontSize:"13px", color:"#374151" }}>Day {i+1}</b>
            <button type="button" onClick={() => remove(i)} style={{ background:"#fee2e2", border:"none", borderRadius:"4px", padding:"2px 8px", cursor:"pointer", color:"#dc2626", fontSize:"12px" }}>Remove</button>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px", marginBottom:"8px" }}>
            <div>
              <label style={{ fontSize:"11px", color:"#6b7280", display:"block", marginBottom:"3px" }}>Day label</label>
              <input value={d.day} onChange={e => update(i, "day", e.target.value)} placeholder="e.g. Day 01"
                style={{ width:"100%", padding:"6px 8px", border:"1px solid #d1d5db", borderRadius:"5px", fontSize:"13px", boxSizing:"border-box" }}/>
            </div>
            <div>
              <label style={{ fontSize:"11px", color:"#6b7280", display:"block", marginBottom:"3px" }}>Location</label>
              <input value={d.location} onChange={e => update(i, "location", e.target.value)} placeholder="e.g. Kandy → Ella"
                style={{ width:"100%", padding:"6px 8px", border:"1px solid #d1d5db", borderRadius:"5px", fontSize:"13px", boxSizing:"border-box" }}/>
            </div>
          </div>
          <div style={{ marginBottom:"6px" }}>
            <label style={{ fontSize:"11px", color:"#6b7280", display:"block", marginBottom:"3px" }}>Title</label>
            <input value={d.title} onChange={e => update(i, "title", e.target.value)} placeholder="e.g. The highland railway"
              style={{ width:"100%", padding:"6px 8px", border:"1px solid #d1d5db", borderRadius:"5px", fontSize:"13px", boxSizing:"border-box" }}/>
          </div>
          <div>
            <label style={{ fontSize:"11px", color:"#6b7280", display:"block", marginBottom:"3px" }}>Description</label>
            <textarea value={d.description} onChange={e => update(i, "description", e.target.value)} rows={2} placeholder="What happens this day..."
              style={{ width:"100%", padding:"6px 8px", border:"1px solid #d1d5db", borderRadius:"5px", fontSize:"13px", resize:"vertical", boxSizing:"border-box" }}/>
          </div>
        </div>
      ))}
      <button type="button" onClick={add} style={{ width:"100%", padding:"8px", background:"#f3f4f6", border:"1px dashed #d1d5db", borderRadius:"6px", cursor:"pointer", fontSize:"13px", color:"#374151" }}>
        + Add Day
      </button>
      {days.length === 0 && <small style={{ color:"#9ca3af", fontSize:"11px" }}>No days added yet. Click "Add Day" to build the itinerary.</small>}
    </div>
  );
}

function GalleryManager({ images, onChange }: { images: string[]; onChange: (imgs: string[]) => void }) {
  const [url, setUrl] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [uploadVal, setUploadVal] = useState("");
  function remove(i: number) { onChange(images.filter((_, j) => j !== i)); }
  function moveUp(i: number) { if (i===0) return; const n=[...images]; [n[i-1],n[i]]=[n[i],n[i-1]]; onChange(n); }
  function addUrl() { const v=url.trim(); if(v&&!images.includes(v)){onChange([...images,v]);setUrl("");} }
  function addUpload() { const v=uploadVal.trim(); if(v&&!images.includes(v)){onChange([...images,v]);setUploadVal("");setShowUpload(false);} }
  return (
    <div>
      {images.length > 0 && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(120px,1fr))", gap:"8px", marginBottom:"10px" }}>
          {images.map((src, i) => (
            <div key={src} style={{ position:"relative", borderRadius:"7px", overflow:"hidden", border:"1px solid #e5e7eb" }}>
              <img src={src} alt="" style={{ width:"100%", height:"85px", objectFit:"cover", display:"block" }} onError={e=>{(e.target as HTMLImageElement).style.opacity="0.3";}}/>
              <div style={{ position:"absolute", top:"3px", right:"3px", display:"flex", gap:"2px" }}>
                {i>0&&<button type="button" onClick={()=>moveUp(i)} style={{ background:"rgba(0,0,0,0.55)", color:"#fff", border:"none", borderRadius:"3px", padding:"2px 5px", cursor:"pointer", fontSize:"10px" }}>↑</button>}
                <button type="button" onClick={()=>remove(i)} style={{ background:"rgba(220,38,38,0.8)", color:"#fff", border:"none", borderRadius:"3px", padding:"2px 5px", cursor:"pointer", fontSize:"10px" }}>✕</button>
              </div>
              <div style={{ padding:"2px 5px", fontSize:"10px", color:"#6b7280", background:"#f9fafb" }}>#{i+1}</div>
            </div>
          ))}
        </div>
      )}
      {!showUpload && (
        <div style={{ display:"flex", gap:"6px", marginBottom:"6px" }}>
          <input type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="Paste image URL..."
            onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();addUrl();}}}
            style={{ flex:1, padding:"7px 10px", borderRadius:"6px", border:"1px solid #d1d5db", fontSize:"13px" }}/>
          <button type="button" onClick={addUrl} style={{ padding:"7px 12px", background:"#1a1a1a", color:"#fff", border:"none", borderRadius:"6px", cursor:"pointer", fontSize:"13px" }}>+ Add</button>
          <button type="button" onClick={()=>setShowUpload(true)} style={{ padding:"7px 12px", background:"#f3f4f6", border:"1px solid #e5e7eb", borderRadius:"6px", cursor:"pointer", fontSize:"13px" }}>Upload R2</button>
        </div>
      )}
      {showUpload && (
        <div style={{ border:"1px solid #e5e7eb", borderRadius:"8px", padding:"10px", marginBottom:"6px" }}>
          <R2ImageUploader label="Upload to Cloudflare R2" value={uploadVal} onChange={setUploadVal} aspectRatioHint="Landscape 1200×800 recommended"/>
          <div style={{ display:"flex", gap:"8px", marginTop:"8px" }}>
            <button type="button" onClick={addUpload} style={{ padding:"7px 14px", background:"#1a1a1a", color:"#fff", border:"none", borderRadius:"6px", cursor:"pointer", fontSize:"13px" }}>Add to Gallery</button>
            <button type="button" onClick={()=>{setShowUpload(false);setUploadVal("");}} style={{ padding:"7px 14px", background:"#f3f4f6", border:"1px solid #e5e7eb", borderRadius:"6px", cursor:"pointer", fontSize:"13px" }}>Cancel</button>
          </div>
        </div>
      )}
      <small style={{ color:"#9ca3af", fontSize:"11px" }}>{images.length} extra photo{images.length!==1?"s":""} · hero is always first</small>
    </div>
  );
}

function DestPicker({ all, selected, onChange }: { all: Destination[]; selected: string[]; onChange: (s: string[]) => void }) {
  const active = all.filter(d => d.isDeleted === 0);
  if (!active.length) return <small style={{ color:"#9ca3af" }}>No destinations yet — add some in <a href="/admin/destinations" target="_blank" style={{ color:"#059669" }}>/admin/destinations</a></small>;
  function toggle(slug: string) { onChange(selected.includes(slug) ? selected.filter(s=>s!==slug) : [...selected, slug]); }
  return (
    <div style={{ display:"flex", flexWrap:"wrap", gap:"7px" }}>
      {active.map(d => {
        const on = selected.includes(d.slug);
        return (
          <button key={d.slug} type="button" onClick={()=>toggle(d.slug)} style={{ display:"flex", alignItems:"center", gap:"4px", padding:"5px 12px", borderRadius:"99px", cursor:"pointer", border:`2px solid ${on?"#059669":"#e5e7eb"}`, background:on?"#ecfdf5":"#f9fafb", color:on?"#065f46":"#6b7280", fontSize:"13px", fontWeight:on?600:400 }}>
            {on&&"✓ "}{d.name}
          </button>
        );
      })}
    </div>
  );
}

function GuidePicker({ all, selected, onChange }: { all: Guide[]; selected: string; onChange: (slug: string) => void }) {
  const active = all.filter(g => g.isDeleted === 0);
  if (!active.length) return <small style={{ color:"#9ca3af" }}>No active guides yet — add some in <a href="/admin/guides" target="_blank" style={{ color:"#059669" }}>/admin/guides</a></small>;
  return (
    <div style={{ display:"flex", flexWrap:"wrap", gap:"7px" }}>
      <button type="button" onClick={() => onChange("")} style={{ display:"flex", alignItems:"center", gap:"4px", padding:"5px 12px", borderRadius:"99px", cursor:"pointer", border:`2px solid ${!selected?"#6366f1":"#e5e7eb"}`, background:!selected?"#eef2ff":"#f9fafb", color:!selected?"#4338ca":"#6b7280", fontSize:"13px", fontWeight:!selected?600:400 }}>
        {!selected&&"✓ "}Unassigned
      </button>
      {active.map(g => {
        const on = selected === g.slug;
        return (
          <button key={g.slug} type="button" onClick={() => onChange(on ? "" : g.slug)} style={{ display:"flex", alignItems:"center", gap:"4px", padding:"5px 12px", borderRadius:"99px", cursor:"pointer", border:`2px solid ${on?"#059669":"#e5e7eb"}`, background:on?"#ecfdf5":"#f9fafb", color:on?"#065f46":"#6b7280", fontSize:"13px", fontWeight:on?600:400 }}>
            <span style={{ width:"18px", height:"18px", borderRadius:"50%", background:g.color, display:"inline-block", flexShrink:0 }}/>
            {on&&"✓ "}{g.name}
          </button>
        );
      })}
    </div>
  );
}

/* ── Main Modal ── */
function TourModal({ tour, isCreating, submitting, destinations, allGuides, onClose, onSave }: {
  tour: Tour | null; isCreating: boolean; submitting: boolean;
  destinations: Destination[]; allGuides: Guide[]; onClose: () => void; onSave: (data: any) => void;
}) {
  const [title, setTitle] = useState(tour?.title || "");
  const [slug, setSlug] = useState(tour?.slug || "");
  const [eyebrow, setEyebrow] = useState(tour?.eyebrow || "");
  const [badge, setBadge] = useState(tour?.badge || "");
  const [destination, setDestination] = useState(tour?.destination || "");
  const [destinationSlugs, setDestinationSlugs] = useState<string[]>(() => parseJsonArr((tour as any)?.destinationSlugs));
  const [duration, setDuration] = useState(String(tour?.duration || 4));
  const [price, setPrice] = useState(String(tour?.price || 1650));
  const [style, setStyle] = useState(tour?.style || "Culture");
  const [groupType, setGroupType] = useState(tour?.groupType || "Private");
  const [maxGuests, setMaxGuests] = useState(String((tour as any)?.maxGuests || 6));
  const [pace, setPace] = useState((tour as any)?.pace || "Easy-moderate");
  const [image, setImage] = useState(tour?.image || "https://images.unsplash.com/photo-1546708973-b339540b5162?w=1200&q=80");
  const [gallery, setGallery] = useState<string[]>(() => parseJsonArr((tour as any)?.gallery));
  const [blurb, setBlurb] = useState(tour?.blurb || "");
  const [highlights, setHighlights] = useState<string[]>(() => parseJsonArr((tour as any)?.highlights));
  const [itineraryDays, setItineraryDays] = useState<ItinDay[]>(() => parseJsonAny((tour as any)?.itineraryDays, []));
  const [included, setIncluded] = useState<string[]>(() => parseJsonArr((tour as any)?.included).length > 0 ? parseJsonArr((tour as any)?.included) : ["Private air-conditioned vehicle","Licensed English-speaking guide","Handpicked accommodation","Daily breakfast","Airport pickup and departure","Activities listed in itinerary"]);
  const [excludes, setExcludes] = useState<string[]>(() => parseJsonArr((tour as any)?.excludes).length > 0 ? parseJsonArr((tour as any)?.excludes) : ["International flights","Travel insurance","Personal purchases","Optional activities","Meals not listed"]);
  const [rating, setRating] = useState(String(tour?.rating || 4.9));
  const [reviews, setReviews] = useState(String(tour?.reviews || 16));
  const [guideSlug, setGuideSlug] = useState((tour as any)?.guideSlug || "");

  function toSlug(t: string) { return t.toLowerCase().trim().replace(/[^\w\s-]/g,"").replace(/[\s_-]+/g,"-").replace(/^-+|-+$/g,""); }
  function handleTitle(v: string) { setTitle(v); if (isCreating) setSlug(toSlug(v)); }
  function handleDest(v: string) { setDestination(v); if (!eyebrow||eyebrow===`${destination} · Private Tour`) setEyebrow(`${v} · Private Tour`); }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !destination || !price) { alert("Title, Destination and Price are required."); return; }
    onSave({ title, slug: slug||undefined, eyebrow: eyebrow||`${destination} · Private Tour`, badge: badge||null, destination, destinationSlugs, duration: Number(duration)||4, price: Number(price)||1500, style, groupType, maxGuests: Number(maxGuests)||6, pace, image, gallery, blurb, highlights, itineraryDays, included, excludes, rating: Math.min(5,Math.max(1,Number(rating)||4.9)), reviews: Number(reviews)||16, guideSlug: guideSlug||null });
  }

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div className="admin-modal-content" onClick={e=>e.stopPropagation()} style={{ maxWidth:"800px", maxHeight:"92vh", overflowY:"auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1.25rem" }}>
          <h2 style={{ margin:0, fontSize:"1.15rem", fontFamily:"var(--font-outfit)" }}>{isCreating?"✦ Create New Tour":`Edit: ${tour?.title}`}</h2>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer" }}><X size={20}/></button>
        </div>

        <form onSubmit={handleSubmit}>
          <SL>Basic Info</SL>
          <div className="admin-form-group"><label>Tour Title *</label><input type="text" required value={title} onChange={e=>handleTitle(e.target.value)} placeholder="e.g. Wild South Safari Escape"/></div>
          <div className="admin-form-row">
            <div className="admin-form-group"><label>Slug (URL)</label><input value={slug} onChange={e=>setSlug(e.target.value)} placeholder="auto from title"/><small style={{ color:"#9ca3af",fontSize:"11px" }}>/tours/{slug||"auto"}</small></div>
            <div className="admin-form-group"><label>Eyebrow / Subtitle</label><input value={eyebrow} onChange={e=>setEyebrow(e.target.value)} placeholder="e.g. Wildlife · Coast"/></div>
          </div>
          <div className="admin-form-row">
            <div className="admin-form-group"><label>Badge (optional)</label><input value={badge} onChange={e=>setBadge(e.target.value)} placeholder="e.g. Best Seller"/></div>
            <div className="admin-form-group"><label>Group Type</label>
              <select value={groupType} onChange={e=>setGroupType(e.target.value)}>
                <option value="Private">Private</option><option value="Small group">Small group</option><option value="Shared">Shared / Join-in</option>
              </select>
            </div>
          </div>

          <SL>Destination & Facts</SL>
          <div className="admin-form-group"><label>Destination Label *</label><input required value={destination} onChange={e=>handleDest(e.target.value)} placeholder="e.g. Yala & Tangalle"/></div>
          <div className="admin-form-group"><label>Link to Destinations</label><DestPicker all={destinations} selected={destinationSlugs} onChange={setDestinationSlugs}/></div>
          <div className="admin-form-row">
            <div className="admin-form-group"><label>Travel Style</label>
              <select value={style} onChange={e=>setStyle(e.target.value)}>
                {["Culture","Wildlife","Coast","Highlands","Wellness","Adventure","Family","Luxury","Nature","Food","Beach"].map(s=><option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="admin-form-group"><label>Duration (days) *</label><input type="number" min="1" max="30" required value={duration} onChange={e=>setDuration(e.target.value)}/><small style={{ color:"#9ca3af",fontSize:"11px" }}>{Math.max(Number(duration)-1,1)} nights</small></div>
          </div>
          <div className="admin-form-row">
            <div className="admin-form-group"><label>Price (USD $) *</label><input type="number" min="50" required value={price} onChange={e=>setPrice(e.target.value)}/></div>
            <div className="admin-form-group"><label>Max Guests</label><input type="number" min="1" max="50" value={maxGuests} onChange={e=>setMaxGuests(e.target.value)}/></div>
          </div>
          <div className="admin-form-row">
            <div className="admin-form-group"><label>Pace</label>
              <select value={pace} onChange={e=>setPace(e.target.value)}>
                {["Easy","Easy-moderate","Moderate","Moderate-challenging","Challenging"].map(p=><option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="admin-form-group"><label>Rating (1–5)</label><input type="number" min="1" max="5" step="0.1" value={rating} onChange={e=>setRating(e.target.value)}/></div>
          </div>
          <div className="admin-form-group" style={{ maxWidth:"200px" }}><label>Review Count</label><input type="number" min="0" value={reviews} onChange={e=>setReviews(e.target.value)}/></div>

          <SL>Assigned Guide</SL>
          <div className="admin-form-group">
            <label>Guide <small style={{ color:"#9ca3af", fontWeight:400 }}>(tour is hidden from public if guide is deleted)</small></label>
            <GuidePicker all={allGuides} selected={guideSlug} onChange={setGuideSlug}/>
          </div>

          <SL>Hero Image</SL>
          <R2ImageUploader label="Tour Hero Image (Cloudflare R2)" value={image} onChange={setImage} aspectRatioHint="1200×800 landscape — shown on cards & banner"/>

          <SL>Gallery Photos (carousel on tour page)</SL>
          <GalleryManager images={gallery} onChange={setGallery}/>

          <SL>Overview & Highlights</SL>
          <div className="admin-form-group"><label>Overview / Blurb *</label><textarea rows={3} required value={blurb} onChange={e=>setBlurb(e.target.value)} placeholder="What makes this tour special..."/></div>
          <div className="admin-form-group">
            <label>Highlights (bullet points shown in overview)</label>
            <TagList items={highlights} onChange={setHighlights} placeholder="e.g. Climb Sigiriya at sunrise"/>
          </div>

          <SL>Day-by-Day Itinerary</SL>
          <ItineraryBuilder days={itineraryDays} onChange={setItineraryDays}/>

          <SL>What's Included / Excluded</SL>
          <div className="admin-form-row" style={{ alignItems:"flex-start" }}>
            <div className="admin-form-group"><label>✅ Included</label><TagList items={included} onChange={setIncluded} placeholder="e.g. Private vehicle"/></div>
            <div className="admin-form-group"><label>❌ Not Included</label><TagList items={excludes} onChange={setExcludes} placeholder="e.g. International flights"/></div>
          </div>

          {/* Preview strip */}
          <div style={{ background:"#f9fafb", border:"1px solid #e5e7eb", borderRadius:"10px", padding:"1rem", marginTop:"0.5rem" }}>
            <p style={{ margin:"0 0 6px", fontSize:"11px", fontWeight:700, color:"#9ca3af", letterSpacing:"0.06em", textTransform:"uppercase" }}>Preview</p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"4px 16px", fontSize:"13px", color:"#374151" }}>
              <span>📌 {destination||"—"}</span><span>🗓 {duration} days · {Math.max(Number(duration)-1,1)} nights</span>
              <span>💰 ${price}/person</span><span>👥 Max {maxGuests} · {pace}</span>
              <span>⭐ {rating} ({reviews} reviews)</span><span>🖼 {gallery.length+1} photos · {itineraryDays.length} itinerary days</span>
              <span>✅ {included.length} included items</span><span>✨ {highlights.length} highlights</span>
              <span>👤 Guide: {guideSlug ? allGuides.find(g=>g.slug===guideSlug)?.name || guideSlug : "Unassigned"}</span>
            </div>
            {image && <img src={image} alt="" style={{ marginTop:"10px", width:"100%", height:"110px", objectFit:"cover", borderRadius:"6px" }} onError={e=>{(e.target as HTMLImageElement).style.display="none";}}/>}
          </div>

          <div style={{ display:"flex", justifyContent:"flex-end", gap:"10px", marginTop:"1rem" }}>
            <button type="button" className="button button-outline" onClick={onClose} disabled={submitting}>Cancel</button>
            <button type="submit" className="button button-dark" disabled={submitting}>{submitting?"Saving to D1...":isCreating?"✦ Create Tour":"Save Changes"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
