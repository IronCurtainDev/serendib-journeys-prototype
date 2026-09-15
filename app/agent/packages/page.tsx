"use client";

import { useEffect, useState } from "react";
import Link from "@/components/ui/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  DollarSign,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { defaultTravelAgents, tours as allTours, type Tour, type TravelAgent } from "@/lib/data";
import { RegisterGuestModal } from "@/components/agent/register-guest-modal";

export default function AgentPackagesPage() {
  const [activeAgent, setActiveAgent] = useState<TravelAgent>(defaultTravelAgents[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("all");
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [targetPackageSlug, setTargetPackageSlug] = useState<string | undefined>(undefined);

  useEffect(() => {
    fetch("/api/agent/auth")
      .then((res) => res.json())
      .then((data) => {
        if (data.agent) setActiveAgent(data.agent);
      })
      .catch(() => {});
  }, []);

  const styles = Array.from(new Set(allTours.map((t) => t.style)));

  const filteredTours = allTours.filter((tour) => {
    const matchesStyle = selectedStyle === "all" || tour.style.toLowerCase() === selectedStyle.toLowerCase();
    const matchesSearch =
      !searchQuery.trim() ||
      tour.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tour.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tour.blurb.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStyle && matchesSearch;
  });

  function handleRegisterForTour(slug: string) {
    setTargetPackageSlug(slug);
    setIsRegisterOpen(true);
  }

  return (
    <div className="agent-packages-page">
      <header className="page-title-banner">
        <div>
          <div className="agent-tag-pill">
            <Briefcase size={13} />
            <span>B2B Wholesale & Partner Rates</span>
          </div>
          <h1>Packages & Commission Yields</h1>
          <p>
            Browse all verified Serendib Journeys tour packages with baseline retail rates, commission yields, and instant client lead registration.
          </p>
        </div>

        <div className="title-banner-actions">
          <div className="partner-yield-indicator">
            <span>Your Commission Rate: </span>
            <strong className="yield-highlight">{activeAgent.commissionRate}% ({activeAgent.tier})</strong>
          </div>
        </div>
      </header>

      {/* Filter and Search Bar */}
      <div className="agent-table-controls">
        <div className="table-search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search packages by title, destination, experience style..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="stage-filter-tabs">
          <button
            type="button"
            className={`filter-tab ${selectedStyle === "all" ? "active" : ""}`}
            onClick={() => setSelectedStyle("all")}
          >
            All Styles ({allTours.length})
          </button>
          {styles.map((style) => (
            <button
              key={style}
              type="button"
              className={`filter-tab ${selectedStyle === style ? "active" : ""}`}
              onClick={() => setSelectedStyle(style)}
            >
              {style}
            </button>
          ))}
        </div>
      </div>

      {/* Packages Grid */}
      <div className="agent-packages-catalog-grid">
        {filteredTours.map((tour) => {
          const retailBasePrice = tour.price;
          const comm2pax = Math.round(retailBasePrice * 2 * (activeAgent.commissionRate / 100));
          const netWholesaleRate2Pax = Math.round(retailBasePrice * 2 - comm2pax);

          return (
            <article key={tour.slug} className="b2b-package-card">
              <div className="b2b-card-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={tour.image} alt={tour.title} />
                <div className="media-overlay-badges">
                  <span className="badge-duration">{tour.duration} Days</span>
                  <span className="badge-style">{tour.style}</span>
                </div>
              </div>

              <div className="b2b-card-content">
                <div className="card-top-meta">
                  <span className="route-text"><MapPin size={13} /> {tour.destination}</span>
                  <span className="rating-text">
                    <Star size={13} fill="currentColor" /> {tour.rating} ({tour.reviews})
                  </span>
                </div>

                <h3>{tour.title}</h3>
                <p className="card-blurb">{tour.blurb}</p>

                {/* B2B Pricing & Commission Breakdown */}
                <div className="b2b-rates-box">
                  <div className="rate-col">
                    <span className="rate-col-label">Retail Base / Pax</span>
                    <strong className="retail-price">${retailBasePrice}</strong>
                  </div>
                  <div className="rate-col">
                    <span className="rate-col-label">B2B Net Rate (2 pax)</span>
                    <strong className="net-price">${netWholesaleRate2Pax.toLocaleString()}</strong>
                  </div>
                  <div className="rate-col commission-col">
                    <span className="rate-col-label">Agent Comm ({activeAgent.commissionRate}%)</span>
                    <strong className="comm-price">${comm2pax.toLocaleString()}</strong>
                  </div>
                </div>

                <div className="b2b-card-actions">
                  <Link
                    href={`/tours/${tour.slug}`}
                    target="_blank"
                    className="button button-outline view-itinerary-btn"
                  >
                    View Public Page
                  </Link>
                  <button
                    type="button"
                    className="button button-gold-cta"
                    onClick={() => handleRegisterForTour(tour.slug)}
                  >
                    <Plus size={15} />
                    <span>Register Guest</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <RegisterGuestModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        activeAgent={activeAgent}
        initialPackageSlug={targetPackageSlug}
      />
    </div>
  );
}
