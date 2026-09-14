"use client";

import Link from "@/components/ui/link";
import { ArrowRight, Binoculars, Landmark, Leaf, ShieldCheck, Sparkles, Star, Waves } from "lucide-react";
import { guides as defaultGuides, images, tours as defaultTours, testimonials as defaultTestimonials, type Tour, type Guide, type Testimonial } from "@/lib/data";
import { TourCard } from "@/components/tour-card";
import { TourCardSkeleton, GuideMiniSkeleton } from "@/components/card-skeletons";
import { TestimonialCard, TestimonialCardSkeleton } from "@/components/testimonial-card";
import { useCachedData } from "@/hooks/use-cached-data";

export default function Home() {
  const { data: toursPayload, isLoading: isLoadingTours } = useCachedData<{ tours?: Tour[] }>("/api/tours");
  const { data: guidesPayload, isLoading: isLoadingGuides } = useCachedData<{ guides?: Guide[] }>("/api/guides");
  const { data: testimonialsPayload, isLoading: isLoadingTestimonials } = useCachedData<{ testimonials?: Testimonial[] }>("/api/testimonials?featured=true");

  const liveTours = Array.isArray(toursPayload?.tours) ? toursPayload.tours : defaultTours;
  const liveGuides = Array.isArray(guidesPayload?.guides) ? guidesPayload.guides : defaultGuides;
  const liveTestimonials = Array.isArray(testimonialsPayload?.testimonials)
    ? testimonialsPayload.testimonials
    : defaultTestimonials.filter((t) => t.isFeatured === 1);

  return (
    <main>
      <section className="hero">
        <img
          src={images.sigiriya}
          alt="Sigiriya rock rising above Sri Lanka's green forest"
          className="hero-image"
        />
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="hero-brand">
            Serendib <span>Journeys</span>
          </p>
          <h1>
            See the island
            <br />
            <em>through local eyes.</em>
          </h1>
          <p className="hero-lede">
            Private, thoughtfully paced tours with trusted local guides—from first hello to final sunset.
          </p>
          <div className="hero-actions">
            <Link href="/tours" className="button button-sun">
              Explore journeys <ArrowRight size={18} />
            </Link>
            <Link href="/planner" className="button button-ghost">
              Design a custom trip
            </Link>
          </div>
        </div>
      </section>

      <section className="search-band" aria-label="Find a trip">
        <div className="search-intro">
          <span>01</span>
          <div>
            <p className="kicker">Start here</p>
            <h2>Find your way around</h2>
          </div>
        </div>
        <form action="/tours" className="trip-search">
          <label>
            <span>Where</span>
            <select className="select-control" name="destination" defaultValue="all">
              <option value="all">Anywhere in Sri Lanka</option>
              <option>Sigiriya</option>
              <option>Ella</option>
              <option>Yala</option>
              <option>South Coast</option>
            </select>
          </label>
          <label>
            <span>Trip length</span>
            <select className="select-control" name="duration" defaultValue="any">
              <option value="any">Any length</option>
              <option value="short">2–3 days</option>
              <option value="week">4–7 days</option>
              <option value="long">8+ days</option>
            </select>
          </label>
          <label>
            <span>Travellers</span>
            <select className="select-control" name="travellers" defaultValue="2">
              <option value="1">1 traveller</option>
              <option value="2">2 travellers</option>
              <option value="4">Family / 4+</option>
            </select>
          </label>
          <button className="search-submit" type="submit" aria-label="Search tours">
            <ArrowRight />
          </button>
        </form>
      </section>

      <section className="section home-tours">
        <div className="section-heading">
          <div>
            <p className="kicker">Handpicked by our local team</p>
            <h2>Journeys travellers love</h2>
          </div>
          <Link className="under-link" href="/tours">
            View all tours <ArrowRight size={17} />
          </Link>
        </div>
        <div className="tour-grid">
          {isLoadingTours ? (
            Array.from({ length: 3 }).map((_, i) => (
              <TourCardSkeleton key={i} />
            ))
          ) : (
            liveTours.slice(0, 3).map((tour) => (
              <TourCard key={tour.slug} tour={tour} />
            ))
          )}
        </div>
      </section>

      <section className="experience-band">
        <div className="experience-copy">
          <p className="kicker light">Choose your rhythm</p>
          <h2>
            One island.
            <br />
            Many ways in.
          </h2>
          <p>Follow what fascinates you. Every route can be adjusted around your pace, priorities and people.</p>
          <Link href="/planner" className="button button-sun">
            Build your journey <ArrowRight size={18} />
          </Link>
        </div>
        <div className="experience-grid">
          {(
            [
              [Binoculars, "Wildlife", "Where elephants roam", "/tours?style=Wildlife"],
              [Landmark, "Living culture", "Old kingdoms, new stories", "/tours?style=Culture"],
              [Leaf, "Hill country", "Tea trails and cool air", "/tours?style=Hill+country"],
              [Waves, "The coast", "Salt, surf and slow days", "/tours?style=The+coast"],
            ] as const
          ).map(([Icon, title, copy, href]) => (
            <Link href={href} className="experience-item" key={title}>
              <Icon />
              <span>
                <b>{title}</b>
                <small>{copy}</small>
              </span>
              <ArrowRight />
            </Link>
          ))}
        </div>
      </section>

      <section className="story-section">
        <div className="story-image">
          <img src={images.train} alt="Traveller enjoying Sri Lanka's hill-country train journey" />
          <span>Ella railway · Central Highlands</span>
        </div>
        <div className="story-copy">
          <p className="kicker">More than a route</p>
          <h2>Travel with people who know the island by heart.</h2>
          <p>
            We pair careful planning with the insight of people who live here. Your guide knows when to leave, where to
            linger and which stories make a place come alive.
          </p>
          <div className="trust-row">
            <div>
              <b>500+</b>
              <span>journeys designed</span>
            </div>
            <div>
              <b>4.9/5</b>
              <span>guest rating</span>
            </div>
            <div>
              <b>24/7</b>
              <span>in-country care</span>
            </div>
          </div>
          <Link href="/guides" className="under-link">
            Meet our local guides <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className="section guide-preview">
        <div className="section-heading">
          <div>
            <p className="kicker">Your people on the ground</p>
            <h2>Meet the storytellers</h2>
          </div>
        </div>
        <div className="guide-row">
          {isLoadingGuides ? (
            Array.from({ length: 3 }).map((_, i) => (
              <GuideMiniSkeleton key={i} />
            ))
          ) : (
            liveGuides.slice(0, 3).map((g) => (
              <Link href={`/guides/${g.slug}`} className="guide-mini" key={g.slug}>
                <div className="avatar large" style={{ background: g.color }}>
                  {g.image ? (
                    <img
                      src={g.image}
                      alt={g.name}
                      className="avatar-img"
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = "none";
                      }}
                    />
                  ) : null}
                  <span className="avatar-initials">{g.initials}</span>
                </div>
                <div>
                  <h3>{g.name}</h3>
                  <p>{g.role}</p>
                  <span>
                    <Star size={14} fill="currentColor" /> {g.rating} · {g.years} years guiding
                  </span>
                </div>
                <ArrowRight />
              </Link>
            ))
          )}
        </div>
      </section>

      <section className="section home-testimonials">
        <div className="section-heading">
          <div>
            <p className="kicker">Memories from the island</p>
            <h2>Loved by travellers worldwide</h2>
          </div>
          <Link className="under-link" href="/testimonials">
            View all stories <ArrowRight size={17} />
          </Link>
        </div>

        <div className="testimonial-grid">
          {isLoadingTestimonials ? (
            Array.from({ length: 3 }).map((_, i) => (
              <TestimonialCardSkeleton key={i} />
            ))
          ) : liveTestimonials.length > 0 ? (
            liveTestimonials.slice(0, 3).map((item) => (
              <TestimonialCard key={item.id ?? item.name} testimonial={item} />
            ))
          ) : (
            <div className="col-span-full py-8 text-center text-muted">
              <p>No featured traveller stories at the moment.</p>
            </div>
          )}
        </div>
      </section>

      <section className="cta-section">
        <div>
          <Sparkles />
          <p className="kicker light">Made for you</p>
          <h2>Have a different journey in mind?</h2>
          <p>Tell us the pace, places and experiences you love. We will shape a private Sri Lanka journey around you.</p>
        </div>
        <Link className="button button-sun" href="/planner">
          Plan my trip <ArrowRight size={18} />
        </Link>
      </section>

      <section className="micro-trust">
        <span>
          <ShieldCheck /> Licensed local partners
        </span>
        <span>Clear pricing</span>
        <span>Flexible itinerary changes</span>
        <span>Human support throughout</span>
      </section>
    </main>
  );
}
