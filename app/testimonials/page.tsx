"use client";

import Link from "@/components/ui/link";
import { ArrowRight, CheckCircle2, MessageSquareQuote, Search, Sparkles, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { testimonials as defaultTestimonials, type Testimonial } from "@/lib/data";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";
import { TestimonialCard, TestimonialCardSkeleton } from "@/components/testimonial-card";
import { useCachedData } from "@/hooks/use-cached-data";

export default function TestimonialsPage() {
  const [page, setPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState<"all" | "featured" | "top">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: payload, isLoading } = useCachedData<{ testimonials?: Testimonial[] }>("/api/testimonials");

  const rawTestimonials = Array.isArray(payload?.testimonials) && payload.testimonials.length > 0
    ? payload.testimonials
    : defaultTestimonials;

  const filtered = useMemo(() => {
    return rawTestimonials.filter((item) => {
      if ((item.isDeleted ?? 0) === 1) return false;

      if (activeFilter === "featured" && item.isFeatured !== 1) return false;
      if (activeFilter === "top" && item.rating < 5.0) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesContent = item.content.toLowerCase().includes(q);
        const matchesCountry = item.country?.toLowerCase().includes(q);
        const matchesTour = item.tourTitle?.toLowerCase().includes(q);
        const matchesGuide = item.guideName?.toLowerCase().includes(q);
        if (!matchesName && !matchesTitle && !matchesContent && !matchesCountry && !matchesTour && !matchesGuide) {
          return false;
        }
      }
      return true;
    });
  }, [rawTestimonials, activeFilter, searchQuery]);

  const averageRating = useMemo(() => {
    const active = rawTestimonials.filter((t) => (t.isDeleted ?? 0) === 0);
    if (active.length === 0) return "5.0";
    const sum = active.reduce((acc, curr) => acc + (Number(curr.rating) || 5), 0);
    const avg = sum / active.length;
    return avg.toFixed(1);
  }, [rawTestimonials]);

  const pagedItems = paginate(filtered, page, PAGE_SIZES.testimonials);

  return (
    <main>
      {/* Page Hero */}
      <section className="page-hero">
        <div>
          <p className="kicker">Real traveller voices</p>
          <h1>Sri Lanka, in our guests&apos; own words</h1>
        </div>
        <p className="max-w-136 leading-relaxed text-muted">
          Every journey is personal. Read honest reflections from travellers who explored ancient kingdoms,
          cloud-forest rails, and southern shores with our verified chauffeur-guides.
        </p>
      </section>

      {/* Trust & Metrics Band */}
      <section className="testimonials-trust-band">
        <div className="trust-metric">
          <div className="metric-icon-wrap">
            <Star size={20} fill="#d97706" color="#d97706" />
          </div>
          <div>
            <b>{averageRating} / 5.0</b>
            <span>Average traveller rating</span>
          </div>
        </div>

        <div className="trust-metric">
          <div className="metric-icon-wrap">
            <CheckCircle2 size={20} color="var(--forest, #183B2B)" />
          </div>
          <div>
            <b>100% Verified</b>
            <span>Direct guest reviews</span>
          </div>
        </div>

        <div className="trust-metric">
          <div className="metric-icon-wrap">
            <Sparkles size={20} color="#b45309" />
          </div>
          <div>
            <b>500+ Journeys</b>
            <span>Custom-designed since 2018</span>
          </div>
        </div>
      </section>

      {/* Filter and Search Bar */}
      <section className="content-wrap" style={{ paddingTop: 0 }}>
        <div className="testimonials-controls">
          <div className="testimonials-tabs" role="tablist">
            <button
              role="tab"
              aria-selected={activeFilter === "all"}
              className={`tab-btn ${activeFilter === "all" ? "active" : ""}`}
              onClick={() => {
                setActiveFilter("all");
                setPage(1);
              }}
            >
              All Stories ({rawTestimonials.length})
            </button>
            <button
              role="tab"
              aria-selected={activeFilter === "featured"}
              className={`tab-btn ${activeFilter === "featured" ? "active" : ""}`}
              onClick={() => {
                setActiveFilter("featured");
                setPage(1);
              }}
            >
              <Sparkles size={14} /> Featured Highlights
            </button>
            <button
              role="tab"
              aria-selected={activeFilter === "top"}
              className={`tab-btn ${activeFilter === "top" ? "active" : ""}`}
              onClick={() => {
                setActiveFilter("top");
                setPage(1);
              }}
            >
              <Star size={14} fill="currentColor" /> 5-Star Reviews
            </button>
          </div>

          <div className="testimonials-search">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search by traveller, tour, guide, country..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="testimonials-search-input"
            />
          </div>
        </div>

        <div className="results-head" style={{ marginTop: "1.25rem" }}>
          <span>
            {isLoading && !payload ? (
              <span
                className="skeleton-shimmer skeleton-line inline-block"
                style={{ width: "120px", height: "18px", verticalAlign: "middle" }}
              />
            ) : (
              <>
                Showing <b>{filtered.length}</b> verified guest stories
              </>
            )}
          </span>
        </div>

        {/* Testimonials Grid */}
        {isLoading && !payload ? (
          <div className="testimonial-grid">
            {Array.from({ length: PAGE_SIZES.testimonials }).map((_, i) => (
              <TestimonialCardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-testimonials">
            <MessageSquareQuote size={40} strokeWidth={1.5} />
            <h3>No testimonials match your search</h3>
            <p>Try clearing your filters or searching with different keywords.</p>
            <button
              onClick={() => {
                setActiveFilter("all");
                setSearchQuery("");
                setPage(1);
              }}
              className="button button-outline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            <div className="testimonial-grid">
              {pagedItems.map((item) => (
                <TestimonialCard key={item.id ?? item.name} testimonial={item} />
              ))}
            </div>

            <ListPagination
              page={page}
              totalItems={filtered.length}
              pageSize={PAGE_SIZES.testimonials}
              onPageChange={setPage}
              label="testimonials"
            />
          </>
        )}

        {/* CTA section */}
        <section className="cta-section" style={{ marginTop: "4rem" }}>
          <div>
            <Sparkles />
            <p className="kicker light">Your turn to explore</p>
            <h2>Ready to shape your own Sri Lanka memories?</h2>
            <p>
              Tell us your rhythm, places of wonder, and preferred pace. We will introduce you to the ideal private guide
              and design an unhurried itinerary around your passions.
            </p>
          </div>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <Link className="button button-sun" href="/planner">
              Design my journey <ArrowRight size={18} />
            </Link>
            <Link className="button button-ghost" href="/tours">
              Browse itineraries
            </Link>
          </div>
        </section>
      </section>
    </main>
  );
}
