"use client";

import Link from "@/components/ui/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { destinations as defaultDestinations, type Destination } from "@/lib/data";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";
import { DestinationCardSkeleton } from "@/components/card-skeletons";
import { useCachedData } from "@/hooks/use-cached-data";

export default function Destinations() {
  const [page, setPage] = useState(1);
  const { data: payload, isLoading } = useCachedData<{ destinations?: Destination[] }>("/api/destinations");

  const items = Array.isArray(payload?.destinations) ? payload.destinations : defaultDestinations;
  const pageItems = paginate(items, page, PAGE_SIZES.destinations);

  return (
    <main>
      <section className="page-hero">
        <div>
          <p className="kicker">From coast to cloud forest</p>
          <h1>Explore the island</h1>
        </div>
        <p className="max-w-136 leading-relaxed text-muted">
          Discover the character of each region, then find journeys and local guides who know it best.
        </p>
      </section>
      <section className="content-wrap">
        <div className="results-head">
          <span>
            {isLoading && !payload ? (
              <span
                className="skeleton-shimmer skeleton-line inline-block"
                style={{ width: "120px", height: "18px", verticalAlign: "middle" }}
              />
            ) : (
              <>
                <b>{items.length}</b> destinations
              </>
            )}
          </span>
        </div>

        {isLoading && !payload ? (
          <div className="destinations-grid">
            {Array.from({ length: PAGE_SIZES.destinations }).map((_, i) => (
              <DestinationCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <>
            <div className="destinations-grid">
              {pageItems.map((place) => (
                <Link href={`/tours?destination=${encodeURIComponent(place.name)}`} className="destination-card" key={place.name}>
                  <img src={place.image} alt={`${place.name}, Sri Lanka - ${place.copy}`} />
                  <div>
                    <p className="kicker light">{place.count}</p>
                    <h2>{place.name}</h2>
                    <p>
                      {place.copy} <ArrowRight size={16} strokeWidth={1.75} />
                    </p>
                  </div>
                </Link>
              ))}
            </div>
            <ListPagination
              page={page}
              totalItems={items.length}
              pageSize={PAGE_SIZES.destinations}
              onPageChange={setPage}
              label="destinations"
            />
          </>
        )}
      </section>
    </main>
  );
}
