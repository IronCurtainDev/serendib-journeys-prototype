"use client";

import { use, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "@/components/ui/link";
import {
  Bed, Check, Clock, Coffee, MapPin, MessageCircle,
  ShieldCheck, Sparkles, Star, Users, X,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookingTravellersSelect } from "@/components/booking-travellers-select";
import { RelatedToursList } from "@/components/related-tours-list";
import { TourGalleryCarousel } from "@/components/tour-gallery-carousel";
import { getRecommendedTours, itinerary as staticItinerary, tours } from "@/lib/data";
import type { Guide } from "@/lib/data";

type ItinDay = { day: string; title: string; location: string; description: string };

function parseArr(val: unknown): string[] {
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === "string") { try { return (JSON.parse(val) as string[]).filter(Boolean); } catch { return []; } }
  return [];
}
function parseItinerary(val: unknown): ItinDay[] {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") { try { return JSON.parse(val) as ItinDay[]; } catch { return []; } }
  return [];
}

const DEFAULT_INCLUDED = [
  "Private air-conditioned vehicle",
  "Licensed English-speaking guide",
  "Handpicked accommodation",
  "Daily breakfast",
  "Airport pickup and departure",
  "Activities listed in itinerary",
];
const DEFAULT_EXCLUDES = [
  "International flights",
  "Travel insurance",
  "Personal purchases",
  "Optional activities",
  "Meals not listed",
];

export default function TourDetail({ params }: { params?: Promise<{ slug: string }> | { slug: string } }) {
  const routerParams = useParams() as { slug?: string };
  const unwrapped = params ? (typeof (params as any)?.then === "function" ? use(params) : (params as { slug: string })) : null;
  const slug = unwrapped?.slug || routerParams?.slug || tours[0].slug;
  const [tour, setTour] = useState(() => tours.find(t => t.slug === slug) ?? tours[0]);
  const [guide, setGuide] = useState<Guide | null>(null);
  const [guideLoaded, setGuideLoaded] = useState(false);

  // Fetch tour from DB
  useEffect(() => {
    fetch(`/api/tours?slug=${encodeURIComponent(slug)}`)
      .then(r => r.json())
      .then(data => { if (data.tour) setTour(data.tour); })
      .catch(err => console.warn("Failed to fetch tour:", err));
  }, [slug]);

  // Fetch the assigned guide — only show if active (not soft-deleted)
  useEffect(() => {
    const guideSlug = (tour as any).guideSlug;
    if (!guideSlug) {
      setGuide(null);
      setGuideLoaded(true);
      return;
    }
    fetch(`/api/guides?slug=${encodeURIComponent(guideSlug)}`)
      .then(r => r.json())
      .then(data => {
        // data.guide is null when guide is soft-deleted (API returns null for deleted guides)
        setGuide(data.guide ?? null);
        setGuideLoaded(true);
      })
      .catch(err => {
        console.warn("Failed to fetch guide:", err);
        setGuide(null);
        setGuideLoaded(true);
      });
  }, [(tour as any).guideSlug]);

  const recommended = getRecommendedTours(tour, 3);
  const nights = Math.max(tour.duration - 1, 1);

  // Gallery
  const galleryExtra = parseArr((tour as any).gallery);
  const galleryImages = [
    { src: tour.image, alt: `${tour.destination} landscape` },
    ...galleryExtra.map((src, i) => ({ src, alt: `${tour.title} – photo ${i + 2}` })),
  ].filter((item, i, list) => item.src && list.findIndex(o => o.src === item.src) === i);

  // Highlights
  const highlights = parseArr((tour as any).highlights);

  // Itinerary
  const itinDays = parseItinerary((tour as any).itineraryDays);
  const hasCustomItinerary = itinDays.length > 0;

  // Included / excluded
  const includedItems = parseArr((tour as any).included);
  const excludedItems = parseArr((tour as any).excludes);
  const showIncluded = includedItems.length > 0 ? includedItems : DEFAULT_INCLUDED;
  const showExcluded = excludedItems.length > 0 ? excludedItems : DEFAULT_EXCLUDES;

  // Fact strip
  const maxGuests = (tour as any).maxGuests || 6;
  const pace = (tour as any).pace || "Easy-moderate";

  return (
    <main className="tour-detail">
      <section className="tour-detail-head">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb-sep" aria-hidden="true">/</span>
          <Link href="/tours">Tours</Link>
          <span className="breadcrumb-sep" aria-hidden="true">/</span>
          <span>{tour.style}</span>
        </nav>
        <p className="kicker">{tour.eyebrow}</p>
        <h1>{tour.title}</h1>
        <div className="tour-title-meta">
          <span className="meta-item rating">
            <Star size={15} fill="currentColor" aria-hidden="true" />
            <span>{tour.rating} ({tour.reviews} reviews)</span>
          </span>
          <span className="meta-sep" aria-hidden="true" />
          <span className="meta-item">
            <MapPin size={14} aria-hidden="true" />
            <span>{tour.destination}</span>
          </span>
          <span className="meta-sep" aria-hidden="true" />
          <span className="meta-item">{(tour as any).groupType || (tour as any).group || "Private"} journey</span>
        </div>
      </section>

      <TourGalleryCarousel images={galleryImages} />

      <div className="detail-facts" role="list">
        <div role="listitem">
          <Clock size={18} aria-hidden="true" />
          <div><b>{tour.duration} days</b><span>Journey length</span></div>
        </div>
        <div role="listitem">
          <Users size={18} aria-hidden="true" />
          <div><b>{(tour as any).groupType || "Private"}</b><span>Just your group</span></div>
        </div>
        <div role="listitem">
          <Users size={18} aria-hidden="true" />
          <div><b>Max {maxGuests}</b><span>Guests</span></div>
        </div>
        <div role="listitem">
          <Coffee size={18} aria-hidden="true" />
          <div><b>{pace}</b><span>Pace</span></div>
        </div>
        <div role="listitem">
          <Bed size={18} aria-hidden="true" />
          <div><b>{nights} night{nights === 1 ? "" : "s"}</b><span>Handpicked stays</span></div>
        </div>
      </div>

      <section className="detail-body">
        <div>
          {/* Overview */}
          <section className="detail-section" id="overview">
            <p className="kicker">The journey</p>
            <h2>A richly layered island, taken at your pace.</h2>
            <p>
              {tour.blurb} This private route balances the places you came to see with the moments
              you could never plan alone: a market breakfast, the quiet side of a temple, a road
              taken just before sunset.
            </p>
            {highlights.length > 0 && (
              <div className="highlights">
                {highlights.map(h => (
                  <div className="highlight" key={h}>
                    <Sparkles size={19} aria-hidden="true" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Itinerary */}
          <section className="detail-section" id="itinerary">
            <h2>Your journey, day by day</h2>
            {hasCustomItinerary ? (
              <Accordion type="single" collapsible defaultValue="day-0">
                {itinDays.map((d, i) => (
                  <AccordionItem value={`day-${i}`} key={i}>
                    <AccordionTrigger>
                      <div className="itinerary-day">
                        <span className="day-label">{d.day}</span>
                        <span>
                          <h3>{d.title}</h3>
                          <small>{d.location}</small>
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="itinerary-day">
                        <span />
                        <div>
                          <p>{d.description}</p>
                          <div className="guide-tags">
                            <span>Private vehicle</span>
                            <span>Breakfast</span>
                            <span>Local host</span>
                          </div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <Accordion type="single" collapsible defaultValue="day-0">
                {staticItinerary.slice(0, Math.min(tour.duration, 7)).map((d, i) => (
                  <AccordionItem value={`day-${i}`} key={d[0]}>
                    <AccordionTrigger>
                      <div className="itinerary-day">
                        <span className="day-label">{d[0]}</span>
                        <span><h3>{d[1]}</h3><small>{d[2]}</small></span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="itinerary-day">
                        <span />
                        <div>
                          <p>{d[3]}</p>
                          <div className="guide-tags">
                            <span>Private vehicle</span><span>Breakfast</span><span>Local host</span>
                          </div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </section>

          {/* Included */}
          <section className="detail-section" id="included">
            <h2>What&apos;s included</h2>
            <div className="include-grid">
              <div>
                <h3>Included</h3>
                <ul className="check-list">
                  {showIncluded.map(x => (
                    <li key={x}><Check size={17} aria-hidden="true" />{x}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Not included</h3>
                <ul className="check-list">
                  {showExcluded.map(x => (
                    <li key={x}><X size={17} aria-hidden="true" />{x}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Guide — only shown when an active guide is assigned */}
          {guideLoaded && guide && (
            <section className="detail-section" id="guide">
              <p className="kicker">Your local host</p>
              <h2>Meet {guide.name.split(" ")[0]}</h2>
              <div className="guide-mini">
                <div className="avatar large" style={{ background: guide.color }}>
                  {guide.image ? (
                    <img
                      src={guide.image}
                      alt={guide.name}
                      className="avatar-img"
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = "none";
                      }}
                    />
                  ) : null}
                  <span className="avatar-initials">{guide.initials}</span>
                </div>
                <div>
                  <h3>{guide.name}</h3>
                  <p>{guide.role}</p>
                  <span className="meta-item rating">
                    <Star size={14} fill="currentColor" aria-hidden="true" />
                    {guide.rating} · {guide.reviews} reviews
                  </span>
                </div>
                <Link href={`/guides/${guide.slug}`}>View profile</Link>
              </div>
              <p className="detail-note">
                Your final guide is confirmed after availability is checked. If {guide.name.split(" ")[0]} is
                unavailable, we&apos;ll introduce another verified specialist with closely matched experience.
              </p>
            </section>
          )}

          {/* Reviews */}
          <section className="detail-section" id="reviews">
            <h2>Loved by curious travellers</h2>
            <article className="review">
              <div className="review-head"><b>Emma R. · United Kingdom</b><span className="stars">★★★★★</span></div>
              <small>April 2026 · Verified traveller</small>
              <p>&quot;The pacing was perfect. We saw the major places, but the market visits and conversations with local families are what we still talk about.&quot;</p>
            </article>
            <article className="review">
              <div className="review-head"><b>Jonas M. · Germany</b><span className="stars">★★★★★</span></div>
              <small>February 2026 · Verified traveller</small>
              <p>&quot;Kasun seemed to know exactly when to arrive everywhere. Clear communication, beautiful stays and no rushed days.&quot;</p>
            </article>
          </section>
        </div>

        <aside className="booking-column">
          <div className="booking-card">
            <p className="kicker">Book your journey</p>
            <p className="big-price">{`$${tour.price.toLocaleString()}`} <small>/ person</small></p>
            <label>Preferred start date<input type="date" defaultValue="2026-10-18" /></label>
            <BookingTravellersSelect />
            <div className="booking-total">
              <span>Estimated total</span>
              <b>{`$${(tour.price * 2).toLocaleString()}`}</b>
            </div>
            <Link href={`/booking?tour=${tour.slug}`} className="button button-dark">Check availability</Link>
            <p className="booking-note"><ShieldCheck size={13} aria-hidden="true" /> Free enquiry · No payment required</p>
            <hr />
            <a className="booking-whatsapp" href="https://wa.me/94115550184">
              <MessageCircle size={16} aria-hidden="true" /> Ask a trip expert
            </a>
          </div>
        </aside>
      </section>

      <RelatedToursList items={recommended} kicker="Also suitable" title={`Other ${tour.style} journeys`} showPagination={false} />

      <div className="mobile-book-bar">
        <span><small>From</small><b>{`$${tour.price.toLocaleString()} / person`}</b></span>
        <Link href={`/booking?tour=${tour.slug}`} className="button button-dark">Check availability</Link>
      </div>
    </main>
  );
}
