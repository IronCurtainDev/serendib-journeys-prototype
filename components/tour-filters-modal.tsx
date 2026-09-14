"use client";

import { useEffect, useState } from "react";
import { X, SlidersHorizontal, Check, Sparkles } from "lucide-react";
import type { Tour } from "@/lib/data";

export interface TourFilterValues {
  style: string;
  durationPreset: string;
  minDays?: number | "";
  maxDays?: number | "";
  pricePreset: string;
  minPrice?: number | "";
  maxPrice?: number | "";
  groupType: string;
  destination: string;
  minRating: number;
  searchQuery?: string;
}

export const DEFAULT_FILTERS: TourFilterValues = {
  style: "All journeys",
  durationPreset: "all",
  minDays: "",
  maxDays: "",
  pricePreset: "all",
  minPrice: "",
  maxPrice: "",
  groupType: "all",
  destination: "all",
  minRating: 0,
  searchQuery: "",
};

export const STYLE_OPTIONS = [
  "All journeys",
  "Culture",
  "Wildlife",
  "Hill country",
  "The coast",
  "Nature",
  "Adventure",
  "Wellness",
  "Beach",
  "Food",
];

export const DURATION_PRESETS = [
  { id: "all", label: "Any length", desc: "All durations" },
  { id: "1-3", label: "1 – 3 days", desc: "Short breaks" },
  { id: "4-7", label: "4 – 7 days", desc: "Classic week" },
  { id: "8-10", label: "8 – 10 days", desc: "In-depth routes" },
  { id: "11+", label: "11+ days", desc: "Grand expeditions" },
];

export const PRICE_PRESETS = [
  { id: "all", label: "Any budget" },
  { id: "under500", label: "Under $500" },
  { id: "500-1000", label: "$500 – $1,000" },
  { id: "1000-1500", label: "$1,000 – $1,500" },
  { id: "above1500", label: "$1,500+" },
];

export const DESTINATION_OPTIONS = [
  { id: "all", label: "All Sri Lanka" },
  { id: "Sigiriya", label: "Sigiriya & Cultural Triangle" },
  { id: "Ella", label: "Ella & Hill Country" },
  { id: "Yala", label: "Yala & Wildlife Parks" },
  { id: "South Coast", label: "South Coast & Beaches" },
  { id: "Galle", label: "Galle & Coast" },
  { id: "Kandy", label: "Kandy & Tea Country" },
  { id: "Mirissa", label: "Mirissa & Southern Beaches" },
];

export const GROUP_OPTIONS = [
  { id: "all", label: "All groups" },
  { id: "Private", label: "Private journey" },
  { id: "Small group", label: "Small group" },
];

export const RATING_OPTIONS = [
  { value: 0, label: "Any rating" },
  { value: 4.8, label: "4.8★ and higher" },
  { value: 4.9, label: "4.9★ top rated" },
];

export function matchesTour(t: Tour, f: TourFilterValues): boolean {
  // 1. Style / Theme filter
  if (f.style && f.style !== "All journeys") {
    const s = f.style.toLowerCase();
    if (s === "hill country" || s === "hill-country") {
      const dest = (t.destination || "").toLowerCase();
      const title = (t.title || "").toLowerCase();
      const blurb = (t.blurb || "").toLowerCase();
      const style = (t.style || "").toLowerCase();
      const eyebrow = (t.eyebrow || "").toLowerCase();
      const isHill =
        dest.includes("ella") ||
        dest.includes("kandy") ||
        dest.includes("nuwara eliya") ||
        dest.includes("horton") ||
        dest.includes("knuckles") ||
        style === "nature" ||
        eyebrow.includes("rail") ||
        eyebrow.includes("nature") ||
        title.includes("tea country") ||
        blurb.includes("tea") ||
        blurb.includes("highland");
      if (!isHill) return false;
    } else if (s === "the coast" || s === "coast" || s === "beach") {
      const dest = (t.destination || "").toLowerCase();
      const title = (t.title || "").toLowerCase();
      const blurb = (t.blurb || "").toLowerCase();
      const style = (t.style || "").toLowerCase();
      const eyebrow = (t.eyebrow || "").toLowerCase();
      const isCoast =
        style === "beach" ||
        eyebrow.includes("coast") ||
        eyebrow.includes("beach") ||
        eyebrow.includes("ocean") ||
        eyebrow.includes("lagoon") ||
        dest.includes("galle") ||
        dest.includes("mirissa") ||
        dest.includes("bentota") ||
        dest.includes("tangalle") ||
        dest.includes("pasikudah") ||
        dest.includes("arugam") ||
        dest.includes("coast") ||
        title.includes("coast") ||
        title.includes("beach") ||
        blurb.includes("ocean") ||
        blurb.includes("beach");
      if (!isCoast) return false;
    } else {
      const styleMatches = (t.style || "").toLowerCase() === s;
      const eyebrowMatches = (t.eyebrow || "").toLowerCase().includes(s);
      if (!styleMatches && !eyebrowMatches) return false;
    }
  }

  // 2. Duration filter
  if (f.durationPreset === "1-3" && (t.duration < 1 || t.duration > 3)) return false;
  if (f.durationPreset === "4-7" && (t.duration < 4 || t.duration > 7)) return false;
  if (f.durationPreset === "8-10" && (t.duration < 8 || t.duration > 10)) return false;
  if (f.durationPreset === "11+" && t.duration < 11) return false;

  if (typeof f.minDays === "number" && f.minDays > 0 && t.duration < f.minDays) return false;
  if (typeof f.maxDays === "number" && f.maxDays > 0 && t.duration > f.maxDays) return false;

  // 3. Price filter
  if (f.pricePreset === "under500" && t.price >= 500) return false;
  if (f.pricePreset === "500-1000" && (t.price < 500 || t.price > 1000)) return false;
  if (f.pricePreset === "1000-1500" && (t.price < 1000 || t.price > 1500)) return false;
  if (f.pricePreset === "above1500" && t.price < 1500) return false;

  if (typeof f.minPrice === "number" && f.minPrice > 0 && t.price < f.minPrice) return false;
  if (typeof f.maxPrice === "number" && f.maxPrice > 0 && t.price > f.maxPrice) return false;

  // 4. Group type filter
  if (f.groupType && f.groupType !== "all") {
    const groupVal = (t.group || (t as { groupType?: string }).groupType || "").toLowerCase();
    if (!groupVal.includes(f.groupType.toLowerCase())) return false;
  }

  // 5. Destination filter
  if (f.destination && f.destination !== "all") {
    const d = f.destination.toLowerCase();
    if (d === "south coast" || d === "south-coast") {
      const dest = (t.destination || "").toLowerCase();
      const isSouthCoast =
        dest.includes("galle") ||
        dest.includes("mirissa") ||
        dest.includes("tangalle") ||
        dest.includes("bentota") ||
        dest.includes("yala");
      if (!isSouthCoast) return false;
    } else {
      const destMatch = (t.destination || "").toLowerCase().includes(d);
      const titleMatch = (t.title || "").toLowerCase().includes(d);
      const blurbMatch = (t.blurb || "").toLowerCase().includes(d);
      if (!destMatch && !titleMatch && !blurbMatch) return false;
    }
  }

  // 6. Rating filter
  if (f.minRating > 0 && (t.rating || 0) < f.minRating) return false;

  // 7. Keyword search filter
  if (f.searchQuery && f.searchQuery.trim()) {
    const q = f.searchQuery.toLowerCase().trim();
    const haystack = [
      t.title,
      t.blurb,
      t.destination,
      t.style,
      t.eyebrow,
      t.badge,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(q)) return false;
  }

  return true;
}

export function countActiveFilters(f: TourFilterValues): number {
  let count = 0;
  if (f.style && f.style !== "All journeys") count++;
  if (f.durationPreset !== "all" || (typeof f.minDays === "number" && f.minDays > 0) || (typeof f.maxDays === "number" && f.maxDays > 0)) count++;
  if (f.pricePreset !== "all" || (typeof f.minPrice === "number" && f.minPrice > 0) || (typeof f.maxPrice === "number" && f.maxPrice > 0)) count++;
  if (f.groupType && f.groupType !== "all") count++;
  if (f.destination && f.destination !== "all") count++;
  if (f.minRating > 0) count++;
  if (f.searchQuery && f.searchQuery.trim()) count++;
  return count;
}

interface TourFiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: TourFilterValues;
  onApply: (next: TourFilterValues) => void;
  onReset: () => void;
  allTours: Tour[];
}

export function TourFiltersModal({
  isOpen,
  onClose,
  filters,
  onApply,
  onReset,
  allTours,
}: TourFiltersModalProps) {
  const [draft, setDraft] = useState<TourFilterValues>(filters);
  const [prevFilters, setPrevFilters] = useState<TourFilterValues>(filters);

  // Sync draft during render when filters prop changes (official React pattern)
  if (filters !== prevFilters) {
    setPrevFilters(filters);
    setDraft(filters);
  }

  // Lock body scroll and handle Escape key
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Calculate live matching count for current draft
  const matchingCount = allTours.filter((t) => matchesTour(t, draft)).length;
  const activeCount = countActiveFilters(draft);

  const handleApply = () => {
    onApply(draft);
    onClose();
  };

  const handleReset = () => {
    setDraft(DEFAULT_FILTERS);
    onReset();
  };

  return (
    <div
      className={`filter-drawer-overlay ${isOpen ? "open" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Filter journeys"
    >
      <div className="filter-drawer-panel">
        {/* Header */}
        <div className="filter-drawer-header">
          <div>
            <h3>
              <SlidersHorizontal size={18} strokeWidth={2} />
              Filter journeys
            </h3>
            <p className="text-xs text-muted mt-0.5 mb-0">
              Customize your Sri Lankan route
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeCount > 0 && (
              <button
                type="button"
                className="filter-drawer-reset-btn"
                onClick={handleReset}
              >
                Reset all
              </button>
            )}
            <button
              type="button"
              className="filter-drawer-close"
              onClick={onClose}
              aria-label="Close filters"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="filter-drawer-body">
          {/* 1. Travel Style */}
          <div className="filter-group">
            <div className="filter-group-title">
              <span>Travel style & theme</span>
              <span className="text-xs text-muted font-normal">
                {draft.style}
              </span>
            </div>
            <div className="filter-chips-grid">
              {STYLE_OPTIONS.map((style) => {
                const selected = draft.style === style;
                return (
                  <button
                    key={style}
                    type="button"
                    className={`filter-choice-pill ${selected ? "selected" : ""}`}
                    onClick={() => setDraft({ ...draft, style })}
                  >
                    {selected && <Check size={13} strokeWidth={2.5} />}
                    {style}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Duration */}
          <div className="filter-group">
            <div className="filter-group-title">
              <span>Journey length</span>
              <span className="text-xs text-muted font-normal">
                {draft.durationPreset !== "all"
                  ? DURATION_PRESETS.find((d) => d.id === draft.durationPreset)?.label
                  : "Any duration"}
              </span>
            </div>
            <div className="filter-chips-grid">
              {DURATION_PRESETS.map((p) => {
                const selected = draft.durationPreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`filter-choice-pill ${selected ? "selected" : ""}`}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        durationPreset: p.id,
                        minDays: "",
                        maxDays: "",
                      })
                    }
                  >
                    {selected && <Check size={13} strokeWidth={2.5} />}
                    {p.label}
                  </button>
                );
              })}
            </div>

            {/* Custom Days Inputs */}
            <div className="mt-2">
              <div className="text-xs text-muted font-medium mb-1">
                Or exact days range:
              </div>
              <div className="filter-range-inputs">
                <div className="filter-input-wrap">
                  <span className="text-xs text-muted">Min</span>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    placeholder="1 day"
                    value={draft.minDays ?? ""}
                    onChange={(e) => {
                      const val = e.target.value ? parseInt(e.target.value, 10) : "";
                      setDraft({
                        ...draft,
                        durationPreset: "custom",
                        minDays: val,
                      });
                    }}
                  />
                </div>
                <span className="text-muted text-sm font-medium">to</span>
                <div className="filter-input-wrap">
                  <span className="text-xs text-muted">Max</span>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    placeholder="21 days"
                    value={draft.maxDays ?? ""}
                    onChange={(e) => {
                      const val = e.target.value ? parseInt(e.target.value, 10) : "";
                      setDraft({
                        ...draft,
                        durationPreset: "custom",
                        maxDays: val,
                      });
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. Budget / Price Range */}
          <div className="filter-group">
            <div className="filter-group-title">
              <span>Budget per person (USD)</span>
              <span className="text-xs text-muted font-normal">
                {draft.pricePreset !== "all"
                  ? PRICE_PRESETS.find((p) => p.id === draft.pricePreset)?.label
                  : "Any budget"}
              </span>
            </div>
            <div className="filter-chips-grid">
              {PRICE_PRESETS.map((p) => {
                const selected = draft.pricePreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`filter-choice-pill ${selected ? "selected" : ""}`}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        pricePreset: p.id,
                        minPrice: "",
                        maxPrice: "",
                      })
                    }
                  >
                    {selected && <Check size={13} strokeWidth={2.5} />}
                    {p.label}
                  </button>
                );
              })}
            </div>

            {/* Custom Price Inputs */}
            <div className="mt-2">
              <div className="text-xs text-muted font-medium mb-1">
                Or custom price bracket:
              </div>
              <div className="filter-range-inputs">
                <div className="filter-input-wrap">
                  <span>$</span>
                  <input
                    type="number"
                    step="50"
                    min="0"
                    placeholder="Min USD"
                    value={draft.minPrice ?? ""}
                    onChange={(e) => {
                      const val = e.target.value ? parseInt(e.target.value, 10) : "";
                      setDraft({
                        ...draft,
                        pricePreset: "custom",
                        minPrice: val,
                      });
                    }}
                  />
                </div>
                <span className="text-muted text-sm font-medium">to</span>
                <div className="filter-input-wrap">
                  <span>$</span>
                  <input
                    type="number"
                    step="50"
                    min="0"
                    placeholder="Max USD"
                    value={draft.maxPrice ?? ""}
                    onChange={(e) => {
                      const val = e.target.value ? parseInt(e.target.value, 10) : "";
                      setDraft({
                        ...draft,
                        pricePreset: "custom",
                        maxPrice: val,
                      });
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4. Group Type */}
          <div className="filter-group">
            <div className="filter-group-title">
              <span>Group travel style</span>
            </div>
            <div className="filter-chips-grid">
              {GROUP_OPTIONS.map((g) => {
                const selected = draft.groupType === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    className={`filter-choice-pill ${selected ? "selected" : ""}`}
                    onClick={() => setDraft({ ...draft, groupType: g.id })}
                  >
                    {selected && <Check size={13} strokeWidth={2.5} />}
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Destination / Region */}
          <div className="filter-group">
            <div className="filter-group-title">
              <span>Regions & destinations</span>
            </div>
            <div className="filter-chips-grid">
              {DESTINATION_OPTIONS.map((d) => {
                const selected = draft.destination === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    className={`filter-choice-pill ${selected ? "selected" : ""}`}
                    onClick={() => setDraft({ ...draft, destination: d.id })}
                  >
                    {selected && <Check size={13} strokeWidth={2.5} />}
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. Rating */}
          <div className="filter-group">
            <div className="filter-group-title">
              <span>Guest rating</span>
            </div>
            <div className="filter-chips-grid">
              {RATING_OPTIONS.map((r) => {
                const selected = draft.minRating === r.value;
                return (
                  <button
                    key={r.value}
                    type="button"
                    className={`filter-choice-pill ${selected ? "selected" : ""}`}
                    onClick={() => setDraft({ ...draft, minRating: r.value })}
                  >
                    {selected && <Check size={13} strokeWidth={2.5} />}
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="filter-drawer-footer">
          <button
            type="button"
            className="filter-drawer-reset-btn"
            disabled={activeCount === 0}
            onClick={handleReset}
          >
            Clear all
          </button>
          <button
            type="button"
            className="filter-drawer-apply-btn"
            onClick={handleApply}
          >
            <Sparkles size={16} />
            {matchingCount === 0
              ? "No matching journeys"
              : `Show ${matchingCount} ${matchingCount === 1 ? "journey" : "journeys"}`}
          </button>
        </div>
      </div>
    </div>
  );
}
