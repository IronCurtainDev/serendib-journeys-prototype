"use client";

import Link from "@/components/ui/link";
import { useState } from "react";
import { TourCard } from "@/components/tour-card";
import { ListPagination } from "@/components/list-pagination";
import { tours, type Tour } from "@/lib/data";
import { PAGE_SIZES, paginate } from "@/lib/paginate";

export function RelatedToursList({
  items = tours,
  guideFirstName,
  kicker,
  title,
  showPagination = true,
}: {
  items?: Tour[];
  guideFirstName?: string;
  kicker?: string;
  title?: string;
  showPagination?: boolean;
}) {
  const [page, setPage] = useState(1);
  const pageItems = paginate(items, page, PAGE_SIZES.relatedTours);
  const headingKicker = kicker ?? "Travel together";
  const headingTitle =
    title ?? (guideFirstName ? `Journeys with ${guideFirstName}` : "Recommended journeys");

  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <p className="kicker">{headingKicker}</p>
          <h2>{headingTitle}</h2>
        </div>
        <Link className="under-link" href="/tours">
          View all tours
        </Link>
      </div>
      <div className="tour-grid">
        {pageItems.map((t) => (
          <TourCard key={t.slug} tour={t} />
        ))}
      </div>
      {showPagination && (
        <ListPagination
          page={page}
          totalItems={items.length}
          pageSize={PAGE_SIZES.relatedTours}
          onPageChange={setPage}
          label="journeys"
        />
      )}
    </section>
  );
}
