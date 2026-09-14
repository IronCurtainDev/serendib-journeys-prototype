"use client";

import Link from "@/components/ui/link";
import { ArrowRight, MapPin, Star } from "lucide-react";
import { useState } from "react";
import { guides as defaultGuides, type Guide } from "@/lib/data";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";
import { GuideCardSkeleton } from "@/components/card-skeletons";
import { useCachedData } from "@/hooks/use-cached-data";

export default function Guides() {
  const [page, setPage] = useState(1);
  const { data: payload, isLoading } = useCachedData<{ guides?: Guide[] }>("/api/guides");

  const items = payload?.guides && payload.guides.length > 0 ? payload.guides : defaultGuides;
  const pageItems = paginate(items, page, PAGE_SIZES.guides);

  return (
    <main>
      <section className="page-hero">
        <div>
          <p className="kicker">People make the journey</p>
          <h1>Meet your local guides</h1>
        </div>
        <p className="max-w-136 leading-relaxed text-muted">
          Experienced, verified storytellers who bring Sri Lanka&apos;s landscapes, wildlife and living cultures into focus.
        </p>
      </section>
      <section className="content-wrap">
        <div className="results-head">
          <span>
            {isLoading && !payload ? (
              <span
                className="skeleton-shimmer skeleton-line inline-block"
                style={{ width: "100px", height: "18px", verticalAlign: "middle" }}
              />
            ) : (
              <>
                <b>{items.length}</b> guides
              </>
            )}
          </span>
        </div>

        {isLoading && !payload ? (
          <div className="guide-grid">
            {Array.from({ length: PAGE_SIZES.guides }).map((_, i) => (
              <GuideCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <>
            <div className="guide-grid">
              {pageItems.map((g) => (
                <article className="guide-card" key={g.slug}>
                  <div className="avatar" style={{ background: g.color }}>
                    {g.image ? (
                      <img
                        src={g.image}
                        alt={`${g.name} - ${g.role} in ${g.base}, Sri Lanka`}
                        className="avatar-img"
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = "none";
                        }}
                      />
                    ) : null}
                    <span className="avatar-initials">{g.initials}</span>
                  </div>
                  <p className="eyebrow">
                    <MapPin size={13} strokeWidth={1.75} />
                    {g.base}, Sri Lanka
                  </p>
                  <h2>{g.name}</h2>
                  <p>
                    <b className="text-ink font-display font-semibold">{g.role}</b>
                  </p>
                  <p>{g.bio}</p>
                  <div className="guide-tags">
                    {g.languages.map((l) => (
                      <span key={l}>{l}</span>
                    ))}
                  </div>
                  <p className="rating">
                    <Star size={15} fill="currentColor" strokeWidth={1.75} /> {g.rating} · {g.reviews} reviews · {g.years}{" "}
                    years
                  </p>
                  <Link href={`/guides/${g.slug}`} className="under-link">
                    View profile <ArrowRight size={16} strokeWidth={1.75} />
                  </Link>
                </article>
              ))}
            </div>
            <ListPagination
              page={page}
              totalItems={items.length}
              pageSize={PAGE_SIZES.guides}
              onPageChange={setPage}
              label="guides"
            />
          </>
        )}
      </section>
    </main>
  );
}
