"use client";

import { Suspense, useMemo, useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { tours, type Tour } from "@/lib/data";
import { TourCard } from "@/components/tour-card";
import { TourCardSkeleton } from "@/components/card-skeletons";
import { BrandSelect } from "@/components/brand-select";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";
import { useCachedData } from "@/hooks/use-cached-data";
import {
  TourFiltersModal,
  DEFAULT_FILTERS,
  matchesTour,
  countActiveFilters,
  type TourFilterValues,
  DURATION_PRESETS,
  PRICE_PRESETS,
  DESTINATION_OPTIONS,
  STYLE_OPTIONS,
} from "@/components/tour-filters-modal";

const topPills = ["All journeys", "Culture", "Wildlife", "Hill country", "The coast", "Adventure"];

const sortOptions = [
  { value: "recommended", label: "Recommended" },
  { value: "price", label: "Lowest price" },
  { value: "duration", label: "Shortest first" },
];

function parseFiltersFromParams(searchParams: URLSearchParams): {
  filters: TourFilterValues;
  sort: string;
} {
  const result: TourFilterValues = { ...DEFAULT_FILTERS };
  let sort = "recommended";

  // 1. Style / Category / Theme
  const rawStyle = searchParams.get("style") || searchParams.get("category") || searchParams.get("theme");
  if (rawStyle) {
    const s = rawStyle.trim().toLowerCase().replace(/[-_]+/g, " ");
    if (s === "wildlife") result.style = "Wildlife";
    else if (s === "culture" || s === "living culture") result.style = "Culture";
    else if (s === "hill country" || s === "highlands") result.style = "Hill country";
    else if (s === "the coast" || s === "coast" || s === "coastal" || s === "beach") result.style = "The coast";
    else if (s === "nature") result.style = "Nature";
    else if (s === "adventure") result.style = "Adventure";
    else if (s === "wellness") result.style = "Wellness";
    else if (s === "food") result.style = "Food";
    else {
      const match = STYLE_OPTIONS.find((opt) => opt.toLowerCase() === s);
      if (match) result.style = match;
    }
  }

  // 2. Destination / Region / Where
  const rawDest = searchParams.get("destination") || searchParams.get("region") || searchParams.get("where");
  if (rawDest && rawDest !== "all") {
    const d = rawDest.trim().toLowerCase().replace(/[-_]+/g, " ");
    if (d === "south coast" || d === "coast") result.destination = "South Coast";
    else if (d === "sigiriya") result.destination = "Sigiriya";
    else if (d === "ella" || d === "hill country") result.destination = "Ella";
    else if (d === "yala") result.destination = "Yala";
    else if (d === "galle") result.destination = "Galle";
    else if (d === "kandy") result.destination = "Kandy";
    else if (d === "mirissa") result.destination = "Mirissa";
    else {
      const match = DESTINATION_OPTIONS.find(
        (opt) => opt.id.toLowerCase() === d || opt.label.toLowerCase().includes(d)
      );
      if (match) result.destination = match.id;
      else result.destination = rawDest;
    }
  }

  // 3. Duration / Days
  const rawDuration = searchParams.get("duration") || searchParams.get("days") || searchParams.get("length");
  if (rawDuration && rawDuration !== "any" && rawDuration !== "all") {
    const dur = rawDuration.trim().toLowerCase();
    if (dur === "short" || dur === "1-3" || dur === "1_3") result.durationPreset = "1-3";
    else if (dur === "week" || dur === "4-7" || dur === "4_7") result.durationPreset = "4-7";
    else if (dur === "long" || dur === "8-10" || dur === "8_10") result.durationPreset = "8-10";
    else if (dur === "11+" || dur === "11plus" || dur === "grand") result.durationPreset = "11+";
  }

  // 4. Travellers / Group
  const rawGroup = searchParams.get("travellers") || searchParams.get("group") || searchParams.get("party");
  if (rawGroup && rawGroup !== "all") {
    const g = rawGroup.trim().toLowerCase();
    if (g === "1" || g === "2" || g === "private") result.groupType = "Private";
    else if (g === "4" || g === "small group" || g === "small-group" || g === "family") result.groupType = "Small group";
  }

  // 5. Price Preset
  const rawPrice = searchParams.get("price") || searchParams.get("budget");
  if (rawPrice && rawPrice !== "all") {
    const match = PRICE_PRESETS.find((p) => p.id === rawPrice);
    if (match) result.pricePreset = match.id;
  }

  // 6. Rating
  const rawRating = searchParams.get("rating");
  if (rawRating) {
    const num = parseFloat(rawRating);
    if (!isNaN(num) && num > 0) result.minRating = num;
  }

  // 7. Keyword search
  const rawQ = searchParams.get("q") || searchParams.get("search");
  if (rawQ && rawQ.trim()) {
    result.searchQuery = rawQ.trim();
  }

  // 8. Sort
  const rawSort = searchParams.get("sort");
  if (rawSort && ["recommended", "price", "duration"].includes(rawSort)) {
    sort = rawSort;
  }

  return { filters: result, sort };
}

function syncUrlWithFilters(filters: TourFilterValues, sort: string) {
  if (typeof window === "undefined") return;

  const params = new URLSearchParams();

  if (filters.style && filters.style !== "All journeys") {
    params.set("style", filters.style);
  }
  if (filters.destination && filters.destination !== "all") {
    params.set("destination", filters.destination);
  }
  if (filters.durationPreset && filters.durationPreset !== "all") {
    params.set("duration", filters.durationPreset);
  }
  if (filters.groupType && filters.groupType !== "all") {
    params.set("group", filters.groupType);
  }
  if (filters.pricePreset && filters.pricePreset !== "all") {
    params.set("price", filters.pricePreset);
  }
  if (filters.minRating > 0) {
    params.set("rating", String(filters.minRating));
  }
  if (filters.searchQuery && filters.searchQuery.trim()) {
    params.set("q", filters.searchQuery.trim());
  }
  if (sort && sort !== "recommended") {
    params.set("sort", sort);
  }

  const queryString = params.toString();
  const nextUrl = queryString ? `/tours?${queryString}` : "/tours";
  window.history.replaceState(null, "", nextUrl);
}

function ToursContent() {
  const searchParams = useSearchParams();

  // Initialize filters and sort directly from URL query parameters
  const [filterValues, setFilterValues] = useState<TourFilterValues>(() => parseFiltersFromParams(searchParams).filters);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [sort, setSort] = useState<string>(() => parseFiltersFromParams(searchParams).sort);
  const [page, setPage] = useState(1);

  // Sync state when external navigation events occur (e.g. browser back / forward)
  useEffect(() => {
    const handlePopState = () => {
      const currentParams = new URLSearchParams(window.location.search);
      const parsed = parseFiltersFromParams(currentParams);
      setFilterValues(parsed.filters);
      setSort(parsed.sort);
      setPage(1);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const { data: toursPayload, isLoading } = useCachedData<{ tours?: Tour[] }>("/api/tours");
  const items = Array.isArray(toursPayload?.tours) ? toursPayload.tours : tours;

  const filtered = useMemo(() => {
    const list = items.filter((t) => matchesTour(t, filterValues));
    return [...list].sort((a, b) =>
      sort === "price" ? a.price - b.price : sort === "duration" ? a.duration - b.duration : b.rating - a.rating
    );
  }, [filterValues, sort, items]);

  const updateFilters = useCallback(
    (updater: TourFilterValues | ((prev: TourFilterValues) => TourFilterValues)) => {
      setFilterValues((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        queueMicrotask(() => syncUrlWithFilters(next, sort));
        return next;
      });
      setPage(1);
    },
    [sort]
  );

  const handleSortChange = (newSort: string) => {
    setSort(newSort);
    queueMicrotask(() => syncUrlWithFilters(filterValues, newSort));
    setPage(1);
  };

  const pageItems = paginate(filtered, page, PAGE_SIZES.tours);
  const activeCount = countActiveFilters(filterValues);

  // Build active filter tags for the chip row
  const activeTags: { id: string; label: string; onRemove: () => void }[] = [];

  if (filterValues.style && filterValues.style !== "All journeys") {
    activeTags.push({
      id: "style",
      label: `Style: ${filterValues.style}`,
      onRemove: () => updateFilters((prev) => ({ ...prev, style: "All journeys" })),
    });
  }

  if (filterValues.durationPreset !== "all") {
    const presetLabel =
      DURATION_PRESETS.find((d) => d.id === filterValues.durationPreset)?.label || filterValues.durationPreset;
    activeTags.push({
      id: "duration",
      label: `Length: ${presetLabel}`,
      onRemove: () => updateFilters((prev) => ({ ...prev, durationPreset: "all", minDays: "", maxDays: "" })),
    });
  } else if (filterValues.minDays || filterValues.maxDays) {
    activeTags.push({
      id: "duration-custom",
      label: `Days: ${filterValues.minDays || 1}–${filterValues.maxDays || 30}`,
      onRemove: () => updateFilters((prev) => ({ ...prev, minDays: "", maxDays: "" })),
    });
  }

  if (filterValues.pricePreset !== "all") {
    const priceLabel =
      PRICE_PRESETS.find((p) => p.id === filterValues.pricePreset)?.label || filterValues.pricePreset;
    activeTags.push({
      id: "price",
      label: `Budget: ${priceLabel}`,
      onRemove: () => updateFilters((prev) => ({ ...prev, pricePreset: "all", minPrice: "", maxPrice: "" })),
    });
  } else if (filterValues.minPrice || filterValues.maxPrice) {
    activeTags.push({
      id: "price-custom",
      label: `USD: $${filterValues.minPrice || 0}–$${filterValues.maxPrice || "any"}`,
      onRemove: () => updateFilters((prev) => ({ ...prev, minPrice: "", maxPrice: "" })),
    });
  }

  if (filterValues.groupType && filterValues.groupType !== "all") {
    activeTags.push({
      id: "group",
      label: `Group: ${filterValues.groupType}`,
      onRemove: () => updateFilters((prev) => ({ ...prev, groupType: "all" })),
    });
  }

  if (filterValues.destination && filterValues.destination !== "all") {
    const destLabel =
      DESTINATION_OPTIONS.find((d) => d.id === filterValues.destination)?.label || filterValues.destination;
    activeTags.push({
      id: "destination",
      label: `Region: ${destLabel}`,
      onRemove: () => updateFilters((prev) => ({ ...prev, destination: "all" })),
    });
  }

  if (filterValues.minRating > 0) {
    activeTags.push({
      id: "rating",
      label: `Rating: ${filterValues.minRating}★+`,
      onRemove: () => updateFilters((prev) => ({ ...prev, minRating: 0 })),
    });
  }

  if (filterValues.searchQuery && filterValues.searchQuery.trim()) {
    activeTags.push({
      id: "search",
      label: `Search: "${filterValues.searchQuery}"`,
      onRemove: () => updateFilters((prev) => ({ ...prev, searchQuery: "" })),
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
          {topPills.map((pill) => {
            const isPillActive =
              pill === "All journeys"
                ? !filterValues.style || filterValues.style === "All journeys"
                : filterValues.style === pill;

            return (
              <button
                key={pill}
                type="button"
                className={`filter-pill ${isPillActive ? "active" : ""}`}
                onClick={() =>
                  updateFilters((prev) => ({
                    ...prev,
                    style: pill === "All journeys" ? "All journeys" : pill,
                  }))
                }
              >
                {pill}
              </button>
            );
          })}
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
              onClick={() => updateFilters(DEFAULT_FILTERS)}
            >
              Clear all
            </button>
          </div>
        )}

        {/* Results Count & Sort Header */}
        <div className="results-head">
          <span>
            {isLoading && !toursPayload ? (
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
              onValueChange={handleSortChange}
              options={sortOptions}
              aria-label="Sort tours"
              className="w-46"
              triggerClassName="h-10 min-h-10 data-[size=default]:h-10"
            />
          </div>
        </div>

        {/* Listings, Loading Skeletons, or Empty State */}
        {isLoading && !toursPayload ? (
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
              onClick={() => updateFilters(DEFAULT_FILTERS)}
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
        onApply={(next) => updateFilters(next)}
        onReset={() => updateFilters(DEFAULT_FILTERS)}
        allTours={items.length > 0 ? items : tours}
      />
    </main>
  );
}

function ToursLoadingFallback() {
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
        <div className="filter-bar" aria-label="Filter tours">
          {topPills.map((pill) => (
            <button key={pill} type="button" className="filter-pill">
              {pill}
            </button>
          ))}
        </div>
        <div className="listing-grid">
          {Array.from({ length: PAGE_SIZES.tours }).map((_, i) => (
            <TourCardSkeleton key={i} />
          ))}
        </div>
      </section>
    </main>
  );
}

export default function ToursPage() {
  return (
    <Suspense fallback={<ToursLoadingFallback />}>
      <ToursContent />
    </Suspense>
  );
}
