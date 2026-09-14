"use client";

import Link from "@/components/ui/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { destinations as defaultDestinations, type Destination } from "@/lib/data";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";
import { DestinationCardSkeleton } from "@/components/card-skeletons";

export default function Destinations() {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetch("/api/destinations")
      .then((res) => res.json())
      .then((data: any) => {
        if (!isMounted) return;
        if (Array.isArray(data.destinations) && data.destinations.length > 0) {
          setItems(data.destinations);
        } else {
          setItems(defaultDestinations);
        }
      })
      .catch((err) => {
        console.warn("Failed to fetch live destinations:", err);
        if (isMounted) setItems(defaultDestinations);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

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
            {isLoading ? (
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

        {isLoading ? (
          <div className="destinations-grid">
            {Array.from({ length: PAGE_SIZES.destinations }).map((_, i) => (
              <DestinationCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <>
            <div className="destinations-grid">
              {pageItems.map((place) => (
                <Link href="/tours" className="destination-card" key={place.name}>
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

