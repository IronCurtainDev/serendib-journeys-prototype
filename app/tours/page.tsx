"use client";

import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { tours, type Tour } from "@/lib/data";
import { TourCard } from "@/components/tour-card";
import { TourCardSkeleton } from "@/components/card-skeletons";
import { BrandSelect } from "@/components/brand-select";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";
import {
  TourFiltersModal,
  DEFAULT_FILTERS,
  matchesTour,
  countActiveFilters,
  type TourFilterValues,
  DURATION_PRESETS,
  PRICE_PRESETS,
  DESTINATION_OPTIONS,
} from "@/components/tour-filters-modal";

const topPills = ["All journeys", "Culture", "Wildlife", "Nature", "Adventure"];

const sortOptions = [
  { value: "recommended", label: "Recommended" },
  { value: "price", label: "Lowest price" },
  { value: "duration", label: "Shortest first" },
];

export default function ToursPage() {
  const [filterValues, setFilterValues] = useState<TourFilterValues>(DEFAULT_FILTERS);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [sort, setSort] = useState("recommended");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Tour[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetch("/api/tours")
      .then((res) => res.json())
      .then((data: any) => {
        if (!isMounted) return;
        if (Array.isArray(data.tours) && data.tours.length > 0) {
          setItems(data.tours);
        } else {
          setItems(tours);
        }
      })
      .catch((err) => {
        console.warn("Failed to load live tours:", err);
        if (isMounted) setItems(tours);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const list = items.filter((t) => matchesTour(t, filterValues));
    return [...list].sort((a, b) =>
      sort === "price" ? a.price - b.price : sort === "duration" ? a.duration - b.duration : b.rating - a.rating
    );
  }, [filterValues, sort, items]);

  useEffect(() => {
    setPage(1);
  }, [filterValues, sort]);

  const pageItems = paginate(filtered, page, PAGE_SIZES.tours);
  const activeCount = countActiveFilters(filterValues);

  // Build active filter tags for the chip row
  const activeTags: { id: string; label: string; onRemove: () => void }[] = [];

  if (filterValues.style && filterValues.style !== "All journeys") {
    activeTags.push({
      id: "style",
      label: `Style: ${filterValues.style}`,
      onRemove: () => setFilterValues((prev) => ({ ...prev, style: "All journeys" })),
    });
  }

  if (filterValues.durationPreset !== "all") {
    const presetLabel = DURATION_PRESETS.find((d) => d.id === filterValues.durationPreset)?.label || filterValues.durationPreset;
    activeTags.push({
      id: "duration",
      label: `Length: ${presetLabel}`,
      onRemove: () => setFilterValues((prev) => ({ ...prev, durationPreset: "all", minDays: "", maxDays: "" })),
    });
  } else if (filterValues.minDays || filterValues.maxDays) {
    activeTags.push({
      id: "duration-custom",
      label: `Days: ${filterValues.minDays || 1}–${filterValues.maxDays || 30}`,
      onRemove: () => setFilterValues((prev) => ({ ...prev, minDays: "", maxDays: "" })),
    });
  }

  if (filterValues.pricePreset !== "all") {
    const priceLabel = PRICE_PRESETS.find((p) => p.id === filterValues.pricePreset)?.label || filterValues.pricePreset;
    activeTags.push({
      id: "price",
      label: `Budget: ${priceLabel}`,
      onRemove: () => setFilterValues((prev) => ({ ...prev, pricePreset: "all", minPrice: "", maxPrice: "" })),
    });
  } else if (filterValues.minPrice || filterValues.maxPrice) {
    activeTags.push({
      id: "price-custom",
      label: `USD: $${filterValues.minPrice || 0}–$${filterValues.maxPrice || "any"}`,
      onRemove: () => setFilterValues((prev) => ({ ...prev, minPrice: "", maxPrice: "" })),
    });
  }

  if (filterValues.groupType && filterValues.groupType !== "all") {
    activeTags.push({
      id: "group",
      label: `Group: ${filterValues.groupType}`,
      onRemove: () => setFilterValues((prev) => ({ ...prev, groupType: "all" })),
    });
  }

  if (filterValues.destination && filterValues.destination !== "all") {
    const destLabel = DESTINATION_OPTIONS.find((d) => d.id === filterValues.destination)?.label || filterValues.destination;
    activeTags.push({
      id: "destination",
      label: `Region: ${destLabel}`,
      onRemove: () => setFilterValues((prev) => ({ ...prev, destination: "all" })),
    });
  }

  if (filterValues.minRating > 0) {
    activeTags.push({
      id: "rating",
      label: `Rating: ${filterValues.minRating}★+`,
      onRemove: () => setFilterValues((prev) => ({ ...prev, minRating: 0 })),
    });
  }

  return (
    <main>
      <section className="page-hero">
        <div>
          <p className="kicker">Curated Sri Lanka tours</p>
          <h1>Find your journey</h1>
        </div>
        <p className="max-w-136 leading-relaxed text-muted">
          Private and small-group routes shaped by local knowledge. Every itinerary can be adjusted around your dates and
          pace.
        </p>
      </section>

      <section className="content-wrap">
        {/* Top Filter Bar */}
        <div className="filter-bar" aria-label="Filter tours">
          {topPills.map((pill) => (
            <button
              key={pill}
              type="button"
              className={`filter-pill ${filterValues.style === pill ? "active" : ""}`}
              onClick={() => setFilterValues((prev) => ({ ...prev, style: pill }))}
            >
              {pill}
            </button>
          ))}
          <button
            type="button"
            className={`filter-pill ${activeCount > 0 ? "active" : ""}`}
            onClick={() => setIsFilterModalOpen(true)}
            aria-label="Open more filters"
          >
            <SlidersHorizontal size={15} strokeWidth={1.75} />
            More filters
            {activeCount > 0 && <span className="filter-badge">{activeCount}</span>}
          </button>
        </div>

        {/* Active Filter Chips */}
        {activeTags.length > 0 && (
          <div className="active-filters-bar" aria-label="Active filters">
            <span className="text-xs uppercase tracking-wider text-muted font-semibold">Active:</span>
            {activeTags.map((tag) => (
              <span key={tag.id} className="active-filter-chip">
                {tag.label}
                <button
                  type="button"
                  onClick={tag.onRemove}
                  aria-label={`Remove filter: ${tag.label}`}
                >
                  <X size={13} strokeWidth={2.5} />
                </button>
              </span>
            ))}
            <button
              type="button"
              className="active-filters-clear"
              onClick={() => setFilterValues(DEFAULT_FILTERS)}
            >
              Clear all
            </button>
          </div>
        )}

        {/* Results Count & Sort Header */}
        <div className="results-head">
          <span>
            {isLoading ? (
              <span
                className="skeleton-shimmer skeleton-line inline-block"
                style={{ width: "130px", height: "18px", verticalAlign: "middle" }}
              />
            ) : (
              <>
                <b>{filtered.length}</b> journeys found
              </>
            )}
          </span>
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-medium text-muted">Sort</span>
            <BrandSelect
              value={sort}
              onValueChange={setSort}
              options={sortOptions}
              aria-label="Sort tours"
              className="w-46"
              triggerClassName="h-10 min-h-10 data-[size=default]:h-10"
            />
          </div>
        </div>

        {/* Listings, Loading Skeletons, or Empty State */}
        {isLoading ? (
          <div className="listing-grid">
            {Array.from({ length: PAGE_SIZES.tours }).map((_, i) => (
              <TourCardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length ? (
          <>
            <div className="listing-grid">
              {pageItems.map((t) => (
                <TourCard tour={t} key={t.slug} />
              ))}
            </div>
            <ListPagination
              page={page}
              totalItems={filtered.length}
              pageSize={PAGE_SIZES.tours}
              onPageChange={setPage}
              label="journeys"
            />
          </>
        ) : (
          <div className="empty-state">
            <h2>No journeys found</h2>
            <p>No tours match your current filter selection. Try adjusting your criteria or clearing filters.</p>
            <button
              type="button"
              className="button button-dark mt-4"
              onClick={() => setFilterValues(DEFAULT_FILTERS)}
            >
              Clear all filters
            </button>
          </div>
        )}
      </section>

      {/* Slide-over Filter Drawer */}
      <TourFiltersModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filters={filterValues}
        onApply={(next) => setFilterValues(next)}
        onReset={() => setFilterValues(DEFAULT_FILTERS)}
        allTours={items.length > 0 ? items : tours}
      />
    </main>
  );

}

