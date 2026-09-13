"use client";

import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { tours } from "@/lib/data";
import { TourCard } from "@/components/tour-card";
import { BrandSelect } from "@/components/brand-select";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";

const filters = ["All journeys", "Culture", "Wildlife", "Nature", "Adventure"];

const sortOptions = [
  { value: "recommended", label: "Recommended" },
  { value: "price", label: "Lowest price" },
  { value: "duration", label: "Shortest first" },
];

export default function ToursPage() {
  const [active, setActive] = useState("All journeys");
  const [sort, setSort] = useState("recommended");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState(tours);

  useEffect(() => {
    fetch("/api/tours")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.tours) && data.tours.length > 0) {
          setItems(data.tours);
        }
      })
      .catch((err) => console.warn("Failed to load live tours:", err));
  }, []);

  const filtered = useMemo(() => {
    const list = active === "All journeys" ? items : items.filter((t) => t.style === active);
    return [...list].sort((a, b) =>
      sort === "price" ? a.price - b.price : sort === "duration" ? a.duration - b.duration : b.rating - a.rating
    );
  }, [active, sort, items]);

  useEffect(() => {
    setPage(1);
  }, [active, sort]);

  const pageItems = paginate(filtered, page, PAGE_SIZES.tours);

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
          {filters.map((f) => (
            <button key={f} className={`filter-pill ${active === f ? "active" : ""}`} onClick={() => setActive(f)}>
              {f}
            </button>
          ))}
          <button className="filter-pill">
            <SlidersHorizontal size={15} strokeWidth={1.75} /> More filters
          </button>
        </div>
        <div className="results-head">
          <span>
            <b>{filtered.length}</b> journeys found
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
        {filtered.length ? (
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
            <h2>No journeys yet</h2>
            <p>Try clearing a filter to see more options.</p>
          </div>
        )}
      </section>
    </main>
  );
}
