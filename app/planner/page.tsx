"use client";

import Link from "@/components/ui/link";
import { ArrowRight, Star } from "lucide-react";
import { useMemo, useState } from "react";
import {
  images,
  matchTours,
  type DurationBucket,
  type Tour,
} from "@/lib/data";

const DURATION_OPTIONS: {
  id: DurationBucket;
  label: string;
  hint: string;
  featured?: boolean;
  image?: string;
}[] = [
  {
    id: "weekend-day",
    label: "Weekend day trip",
    hint: "Leave Saturday morning, home by night",
    featured: true,
    image: images.sigiriya,
  },
  {
    id: "2-days",
    label: "Full weekend",
    hint: "Two days, one overnight away",
    featured: true,
    image: images.train,
  },
  {
    id: "3-5-days",
    label: "3-5 days",
    hint: "A focused island circuit",
  },
  {
    id: "7-9-days",
    label: "7-9 days",
    hint: "Culture, wildlife and coast",
  },
  {
    id: "10-plus-days",
    label: "10+ days",
    hint: "The full island rhythm",
  },
];

const PARTIES = ["Couple", "Family", "Friends", "Solo"] as const;
const INTERESTS = [
  "Wildlife",
  "Culture",
  "Nature",
  "Beach",
  "Food",
  "Adventure",
  "Wellness",
  "Photography",
] as const;

function durationLabel(bucket: DurationBucket): string {
  return DURATION_OPTIONS.find((d) => d.id === bucket)?.label ?? bucket;
}

function MatchCard({ tour }: { tour: Tour }) {
  return (
    <article className="planner-match-card">
      <div className="planner-match-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tour.image} alt="" />
      </div>
      <div className="planner-match-body">
        <p className="planner-match-meta">
          {tour.duration} {tour.duration === 1 ? "day" : "days"} · {tour.destination}
          {tour.badge ? ` · ${tour.badge}` : ""}
        </p>
        <h3>{tour.title}</h3>
        <p>{tour.blurb}</p>
        <div className="planner-match-foot">
          <span className="planner-match-price">
            from ${tour.price}
            <span className="planner-match-rating">
              <Star size={14} fill="currentColor" aria-hidden />
              {tour.rating}
            </span>
          </span>
          <Link className="button button-dark" href={`/tours/${tour.slug}`}>
            View trip <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </article>
  );
}

function PreviewCard({ tour }: { tour: Tour }) {
  return (
    <article className="planner-preview-card">
      <div className="planner-preview-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tour.image} alt="" />
      </div>
      <div className="planner-preview-body">
        <p className="planner-preview-meta">
          {tour.duration} {tour.duration === 1 ? "day" : "days"} · {tour.style}
        </p>
        <h3>{tour.title}</h3>
        <p className="planner-preview-price">from ${tour.price}</p>
      </div>
    </article>
  );
}

export default function Planner() {
  const [days, setDays] = useState<DurationBucket>("weekend-day");
  const [party, setParty] = useState<string>("Couple");
  const [loves, setLoves] = useState<string[]>(["Wildlife", "Culture"]);
  const [done, setDone] = useState(false);

  const matches = useMemo(
    () => matchTours({ days, party, loves, limit: 3 }),
    [days, party, loves],
  );

  const toggle = (x: string) => {
    setLoves((prev) =>
      prev.includes(x) ? prev.filter((v) => v !== x) : [...prev, x],
    );
  };

  if (done) {
    return (
      <main className="planner-page">
        <section className="planner-results">
          <div className="planner-results-intro">
            <h1>Trips that fit your rhythm.</h1>
            <p>
              Based on a {durationLabel(days).toLowerCase()}, travelling as a{" "}
              {party.toLowerCase()}
              {loves.length > 0
                ? `, with interest in ${loves.join(", ").toLowerCase()}`
                : ""}
              .
            </p>
            <button
              type="button"
              className="button button-outline"
              onClick={() => setDone(false)}
            >
              Adjust answers
            </button>
          </div>
          <div className="planner-match-grid">
            {matches.map((tour) => (
              <MatchCard key={tour.slug} tour={tour} />
            ))}
          </div>
          {matches.length === 0 ? (
            <p className="planner-empty">
              No exact matches yet. Adjust your answers to see packages.
            </p>
          ) : null}
        </section>
      </main>
    );
  }

  return (
    <main className="planner-page">
      <header className="planner-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="planner-hero-image"
          src={images.sigiriya}
          alt=""
        />
        <div className="planner-hero-scrim" aria-hidden />
        <div className="planner-hero-copy">
          <p className="kicker light">Trip planner</p>
          <h1>Find your Sri Lanka weekend.</h1>
          <p>
            Day trips or a full overnight weekend. Pick a length, then we match
            real packages.
          </p>
        </div>
      </header>

      <section className="planner-panel" aria-labelledby="planner-duration">
        <h2 id="planner-duration">How long would you like to travel?</h2>
        <div className="planner-duration-gallery">
          <div className="planner-duration-featured">
            {DURATION_OPTIONS.filter((d) => d.featured).map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`planner-duration-tile featured ${days === opt.id ? "active" : ""}`}
                onClick={() => setDays(opt.id)}
              >
                {opt.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={opt.image} alt="" />
                ) : null}
                <span className="planner-duration-tile-copy">
                  <strong>{opt.label}</strong>
                  <span>{opt.hint}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="planner-duration-compact">
            {DURATION_OPTIONS.filter((d) => !d.featured).map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`planner-duration-tile compact ${days === opt.id ? "active" : ""}`}
                onClick={() => setDays(opt.id)}
              >
                <strong>{opt.label}</strong>
                <span>{opt.hint}</span>
              </button>
            ))}
          </div>
        </div>

        <h2>Who are you travelling with?</h2>
        <div className="choice-grid planner-chip-grid">
          {PARTIES.map((x) => (
            <button
              key={x}
              type="button"
              className={`choice ${party === x ? "active" : ""}`}
              onClick={() => setParty(x)}
            >
              {x}
            </button>
          ))}
        </div>

        <h2>What would you love to experience?</h2>
        <div className="choice-grid planner-chip-grid">
          {INTERESTS.map((x) => (
            <button
              key={x}
              type="button"
              className={`choice ${loves.includes(x) ? "active" : ""}`}
              onClick={() => toggle(x)}
            >
              {x}
            </button>
          ))}
        </div>

        <div className="planner-preview" aria-live="polite">
          <div className="planner-preview-head">
            <h2>Suitable trips</h2>
            <span>
              {matches.length} match{matches.length === 1 ? "" : "es"} for your
              answers
            </span>
          </div>
          {matches.length > 0 ? (
            <div className="planner-preview-grid">
              {matches.map((tour) => (
                <PreviewCard key={tour.slug} tour={tour} />
              ))}
            </div>
          ) : (
            <p className="planner-empty">
              No exact matches yet. Adjust your answers to see packages.
            </p>
          )}
        </div>

        <div className="planner-action-bar">
          <span>
            {loves.length} interest{loves.length === 1 ? "" : "s"} selected
          </span>
          <button
            type="button"
            className="button button-dark"
            onClick={() => setDone(true)}
          >
            Show my matches <ArrowRight size={17} />
          </button>
        </div>
      </section>
    </main>
  );
}
