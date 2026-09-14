"use client";

import Link from "@/components/ui/link";
import { CheckCircle2, MapPin, Quote, Star, User } from "lucide-react";
import type { Testimonial } from "@/lib/data";

interface TestimonialCardProps {
  testimonial: Testimonial;
  compact?: boolean;
}

export function TestimonialCard({ testimonial, compact = false }: TestimonialCardProps) {
  const initials = testimonial.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <article className={`testimonial-card ${compact ? "compact" : ""}`}>
      <div className="testimonial-card-header">
        <div className="testimonial-stars" aria-label={`${testimonial.rating} out of 5 stars`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={15}
              className={i < Math.round(testimonial.rating) ? "star-filled" : "star-empty"}
              fill={i < Math.round(testimonial.rating) ? "currentColor" : "none"}
            />
          ))}
          <span className="testimonial-score">{Number(testimonial.rating).toFixed(1)}</span>
        </div>
        <span className="testimonial-quote-badge" aria-hidden="true">
          <Quote size={18} />
        </span>
      </div>

      <h3 className="testimonial-title">&ldquo;{testimonial.title}&rdquo;</h3>

      <p className="testimonial-body">{testimonial.content}</p>

      {(testimonial.tourTitle || testimonial.guideName) && (
        <div className="testimonial-journey-meta">
          {testimonial.tourTitle && (
            testimonial.tourSlug ? (
              <Link href={`/tours/${testimonial.tourSlug}`} className="testimonial-tag tour-tag">
                {testimonial.tourTitle}
              </Link>
            ) : (
              <span className="testimonial-tag tour-tag">{testimonial.tourTitle}</span>
            )
          )}
          {testimonial.guideName && (
            <span className="testimonial-tag guide-tag">
              Guide: {testimonial.guideName}
            </span>
          )}
        </div>
      )}

      <div className="testimonial-author">
        <div className="testimonial-avatar">
          {testimonial.avatar ? (
            <img
              src={testimonial.avatar}
              alt={testimonial.name}
              className="testimonial-avatar-img"
              onError={(e) => {
                (e.currentTarget as HTMLElement).style.display = "none";
              }}
            />
          ) : null}
          <span className="testimonial-avatar-initials">{initials || <User size={14} />}</span>
        </div>

        <div className="testimonial-author-info">
          <div className="testimonial-author-name-row">
            <span className="testimonial-author-name">{testimonial.name}</span>
            <span className="verified-badge" title="Verified traveller with Serendib Journeys">
              <CheckCircle2 size={12} /> Verified Traveller
            </span>
          </div>
          <div className="testimonial-author-sub">
            <span className="testimonial-country">
              <MapPin size={12} /> {testimonial.country}
            </span>
            {testimonial.travelDate && (
              <>
                <span className="meta-dot">·</span>
                <span className="testimonial-date">{testimonial.travelDate}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function TestimonialCardSkeleton() {
  return (
    <article className="testimonial-card skeleton-card" aria-hidden="true">
      <div className="testimonial-card-header" style={{ marginBottom: "1rem" }}>
        <div className="skeleton-shimmer skeleton-line" style={{ width: "90px", height: "16px" }} />
        <div className="skeleton-shimmer skeleton-line" style={{ width: "24px", height: "24px", borderRadius: "50%" }} />
      </div>

      <div
        className="skeleton-shimmer skeleton-line"
        style={{ width: "80%", height: "22px", marginBottom: "0.85rem" }}
      />
      <div
        className="skeleton-shimmer skeleton-line"
        style={{ width: "100%", height: "14px", marginBottom: "0.45rem" }}
      />
      <div
        className="skeleton-shimmer skeleton-line"
        style={{ width: "95%", height: "14px", marginBottom: "0.45rem" }}
      />
      <div
        className="skeleton-shimmer skeleton-line"
        style={{ width: "70%", height: "14px", marginBottom: "1.25rem" }}
      />

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem" }}>
        <div className="skeleton-shimmer skeleton-line" style={{ width: "120px", height: "22px", borderRadius: "12px" }} />
        <div className="skeleton-shimmer skeleton-line" style={{ width: "90px", height: "22px", borderRadius: "12px" }} />
      </div>

      <div className="testimonial-author">
        <div
          className="skeleton-shimmer skeleton-line"
          style={{ width: "42px", height: "42px", borderRadius: "50%" }}
        />
        <div style={{ flex: 1 }}>
          <div
            className="skeleton-shimmer skeleton-line"
            style={{ width: "130px", height: "15px", marginBottom: "0.35rem" }}
          />
          <div
            className="skeleton-shimmer skeleton-line"
            style={{ width: "90px", height: "12px" }}
          />
        </div>
      </div>
    </article>
  );
}
