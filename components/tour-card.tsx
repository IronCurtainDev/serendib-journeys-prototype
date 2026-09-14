"use client";

import Link from "@/components/ui/link";
import { Heart, MapPin, Star } from "lucide-react";
import { useState } from "react";
import type { Tour } from "@/lib/data";

export function TourCard({ tour }: { tour: Tour }) {
  const [saved, setSaved] = useState(false);
  return (
    <article className="tour-card">
      <div className="tour-image-wrap">
        <img src={tour.image} alt={`${tour.title} - ${tour.destination}, Sri Lanka`} className="tour-image" />
        {tour.badge && <span className="tour-badge">{tour.badge}</span>}
        <button className={`save-button ${saved ? "saved" : ""}`} aria-label={saved ? "Remove from saved" : "Save tour"} onClick={() => setSaved(!saved)}><Heart size={18} fill={saved ? "currentColor" : "none"} /></button>
      </div>
      <div className="tour-card-body">
        <p className="eyebrow">{tour.eyebrow}</p>
        <Link href={`/tours/${tour.slug}`}><h3>{tour.title}</h3></Link>
        <p className="card-blurb">{tour.blurb}</p>
        <div className="tour-meta"><span><MapPin size={14} />{tour.destination}</span><span>{tour.duration} days</span><span>{tour.group}</span></div>
        <div className="tour-card-footer">
          <span className="rating"><Star size={15} fill="currentColor" /> {tour.rating} <small>({tour.reviews})</small></span>
          <span className="price"><small>From</small>${tour.price.toLocaleString()} <small>/ person</small></span>
        </div>
      </div>
    </article>
  );
}
