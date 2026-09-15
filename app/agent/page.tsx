"use client";

import Link from "@/components/ui/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Filter,
  Globe,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  TrendingUp,
  User,
  Users,
} from "lucide-react";
import {
  defaultPotentialGuests,
  defaultTravelAgents,
  tours as allTours,
  type PotentialGuestItem,
  type TravelAgent,
} from "@/lib/data";
import { RegisterGuestModal } from "@/components/agent/register-guest-modal";
import { GuestDetailDrawer } from "@/components/agent/guest-detail-drawer";

function stageBadgeClass(status: string) {
  switch (status) {
    case "Confirmed":
      return "status-confirmed";
    case "Proposal Sent":
      return "status-proposal";
    case "Under Review":
      return "status-reviewing";
    case "On Hold":
    case "Lost":
      return "status-hold";
    default:
      return "status-prospect";
  }
}

export default function AgentDashboardPage() {
  const [activeAgent, setActiveAgent] = useState<TravelAgent>(defaultTravelAgents[0]);
  const [guests, setGuests] = useState<PotentialGuestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStage, setSelectedStage] = useState("all");

  // Modals & Drawers
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [preselectedPackage, setPreselectedPackage] = useState<string | undefined>(undefined);
  const [selectedGuest, setSelectedGuest] = useState<PotentialGuestItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      // 1. Fetch authenticated agent
      const authRes = await fetch("/api/agent/auth");
      const authData = await authRes.json();
      if (authData.agent) {
        setActiveAgent(authData.agent);
      }

      // 2. Fetch potential guests
      const guestsRes = await fetch("/api/agent/guests");
      const guestsData = await guestsRes.json();
      if (Array.isArray(guestsData.guests)) {
        setGuests(guestsData.guests);
      } else {
        setGuests(defaultPotentialGuests);
      }
    } catch {
      setGuests(defaultPotentialGuests);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Filtered guests
  const filteredGuests = useMemo(() => {
    return guests.filter((g) => {
      const matchesStage = selectedStage === "all" || g.status.toLowerCase() === selectedStage.toLowerCase();
      const matchesSearch =
        !searchQuery.trim() ||
        g.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.guestCountry.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.packageTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.reference.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStage && matchesSearch;
    });
  }, [guests, selectedStage, searchQuery]);

  // Calculated KPI stats
  const totalGuestsCount = guests.length;
  const totalPipelineBudget = guests.reduce((sum, g) => sum + (Number(g.potentialBudgetLimit) || 0), 0);
  const totalEstCommission = guests.reduce((sum, g) => sum + (Number(g.estimatedCommission) || 0), 0);
  const confirmedCount = guests.filter((g) => g.status === "Confirmed").length;
  const inProgressCount = guests.filter(
    (g) => g.status === "Proposal Sent" || g.status === "Under Review" || g.status === "New Prospect"
  ).length;

  function handleGuestCreated(newGuest: PotentialGuestItem) {
    setGuests((prev) => [newGuest, ...prev]);
  }

  function handleGuestUpdated(updated: PotentialGuestItem) {
    setGuests((prev) => prev.map((g) => (g.reference === updated.reference ? updated : g)));
    setSelectedGuest(updated);
  }

  function openRegisterForPackage(slug: string) {
    setPreselectedPackage(slug);
    setIsRegisterOpen(true);
  }

  return (
    <div className="agent-dashboard-page">
      {/* Top Welcome Banner */}
      <section className="agent-welcome-banner">
        <div className="welcome-left">
          <div className="agent-tag-pill">
            <Sparkles size={13} />
            <span>B2B Travel Partner Portal</span>
          </div>
          <h1>
            {activeAgent.agencyName}
            <span className="agent-sub-title"> · {activeAgent.name}</span>
          </h1>
          <p>
            Welcome to your dedicated Serendib Journeys advisor portal. Register potential guests with preferred packages and budget limits, track tailored proposals, and lock in your agency commissions.
          </p>
        </div>

        <div className="welcome-right">
          <div className="partner-card-badge">
            <div className="partner-card-head">
              <span className="partner-label">Partner Tier</span>
              <span className="partner-tier-name">{activeAgent.tier}</span>
            </div>
            <div className="partner-rate-row">
              <span className="rate-num">{activeAgent.commissionRate}%</span>
              <span className="rate-desc">Guaranteed Agency Commission</span>
            </div>
            <div className="partner-code-row">
              <span>Agent ID: <b>{activeAgent.agentCode}</b></span>
              <span>Region: <b>{activeAgent.country}</b></span>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Stats Grid */}
      <section className="agent-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon-wrap icon-users">
            <Users size={22} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Registered Potential Guests</span>
            <strong className="kpi-value">{totalGuestsCount}</strong>
            <span className="kpi-trend positive">{inProgressCount} active inquiries in progress</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrap icon-budget">
            <DollarSign size={22} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Total Pipeline Budget Limits</span>
            <strong className="kpi-value">${totalPipelineBudget.toLocaleString()}</strong>
            <span className="kpi-trend">Across all submitted client inquiries</span>
          </div>
        </div>

        <div className="kpi-card highlight-kpi">
          <div className="kpi-icon-wrap icon-commission">
            <TrendingUp size={22} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Projected Agent Commission</span>
            <strong className="kpi-value">${totalEstCommission.toLocaleString()}</strong>
            <span className="kpi-trend highlight-trend">Calculated at {activeAgent.commissionRate}% average tier</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrap icon-confirmed">
            <CheckCircle2 size={22} />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Confirmed Bookings</span>
            <strong className="kpi-value">{confirmedCount}</strong>
            <span className="kpi-trend positive">Ready for ground execution</span>
          </div>
        </div>
      </section>

      {/* Quick Action CTA Box */}
      <section className="agent-quick-action-cta">
        <div className="cta-copy">
          <h3>Have a New Client or Party Interested in Sri Lanka?</h3>
          <p>
            Register their preferences, preferred package, group size, and <strong>potential budget limit</strong>.
            Our Colombo travel desk will review availability, tailor the itinerary, and reserve your agency commission.
          </p>
        </div>
        <button
          type="button"
          className="button button-gold-cta"
          onClick={() => {
            setPreselectedPackage(undefined);
            setIsRegisterOpen(true);
          }}
        >
          <Plus size={18} />
          <span>Register Potential Guest</span>
        </button>
      </section>

      {/* Registered Guests Section */}
      <section className="agent-guests-section">
        <div className="section-head">
          <div>
            <h2>Registered Potential Guests & Pipeline</h2>
            <p>Review and manage all potential guest leads, package selections, and budget limits.</p>
          </div>

          <div className="section-actions">
            <button
              type="button"
              className="refresh-btn"
              onClick={loadData}
              title="Refresh leads list"
            >
              <RefreshCw size={15} className={loading ? "spin" : ""} />
            </button>
            <button
              type="button"
              className="button button-dark"
              onClick={() => {
                setPreselectedPackage(undefined);
                setIsRegisterOpen(true);
              }}
            >
              <Plus size={16} />
              <span>Register Guest</span>
            </button>
          </div>
        </div>

        {/* Controls Bar: Search & Stage Filters */}
        <div className="agent-table-controls">
          <div className="table-search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search by guest name, country, reference, package..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="stage-filter-tabs">
            <button
              type="button"
              className={`filter-tab ${selectedStage === "all" ? "active" : ""}`}
              onClick={() => setSelectedStage("all")}
            >
              All ({guests.length})
            </button>
            <button
              type="button"
              className={`filter-tab ${selectedStage === "new prospect" ? "active" : ""}`}
              onClick={() => setSelectedStage("new prospect")}
            >
              New Prospects
            </button>
            <button
              type="button"
              className={`filter-tab ${selectedStage === "proposal sent" ? "active" : ""}`}
              onClick={() => setSelectedStage("proposal sent")}
            >
              Proposal Sent
            </button>
            <button
              type="button"
              className={`filter-tab ${selectedStage === "under review" ? "active" : ""}`}
              onClick={() => setSelectedStage("under review")}
            >
              Under Review
            </button>
            <button
              type="button"
              className={`filter-tab ${selectedStage === "confirmed" ? "active" : ""}`}
              onClick={() => setSelectedStage("confirmed")}
            >
              Confirmed
            </button>
          </div>
        </div>

        {/* Potential Guests List / Table */}
        {filteredGuests.length === 0 ? (
          <div className="agent-empty-box">
            <Users size={36} />
            <h3>No potential guests found</h3>
            <p>
              {searchQuery || selectedStage !== "all"
                ? "No guest records match your filter criteria. Try adjusting your search."
                : "No potential guests have been registered yet. Click below to add your first client inquiry."}
            </p>
            <button
              type="button"
              className="button button-gold-cta"
              onClick={() => {
                setPreselectedPackage(undefined);
                setIsRegisterOpen(true);
              }}
            >
              <Plus size={16} />
              <span>Register First Potential Guest</span>
            </button>
          </div>
        ) : (
          <>
            {/* Desktop / Tablet Data Table */}
            <div className="agent-table-card desktop-table-card">
              <div className="table-responsive">
                <table className="agent-data-table">
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Guest / Party</th>
                      <th>Package Details</th>
                      <th>Travel Dates</th>
                      <th>Potential Budget Limit</th>
                      <th>Est. Commission</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGuests.map((guest) => (
                      <tr
                        key={guest.reference}
                        className="clickable-row"
                        onClick={() => {
                          setSelectedGuest(guest);
                          setIsDrawerOpen(true);
                        }}
                      >
                        <td className="ref-cell">
                          <span className="ref-tag">{guest.reference}</span>
                          <small className="priority-dot-wrap">
                            <span className={`dot priority-${guest.priority.toLowerCase()}`} />
                            {guest.priority}
                          </small>
                        </td>

                        <td className="guest-cell">
                          <strong>{guest.guestName}</strong>
                          <span className="country-sub">
                            <Globe size={12} /> {guest.guestCountry} · {guest.travelersCount} pax
                          </span>
                        </td>

                        <td className="package-cell">
                          <div className="package-title-line">
                            <span className={`pkg-name ${!guest.packageSlug ? "open-lead-text" : ""}`}>
                              {guest.packageTitle}
                            </span>
                          </div>
                          {guest.packageSlug ? (
                            <span className="accommodation-badge">
                              {guest.accommodationTier || "Boutique Luxury"}
                            </span>
                          ) : (
                            <span className="open-lead-pill">Open Lead</span>
                          )}
                        </td>

                        <td className="dates-cell">
                          <span>{guest.startDate || "Flexible / TBD"}</span>
                          <small>{guest.durationDays > 0 ? `${guest.durationDays} Days` : "Open dates"}</small>
                        </td>

                        <td className="budget-cell">
                          {Number(guest.potentialBudgetLimit) > 0 ? (
                            <>
                              <strong className="budget-value">
                                {guest.currency} {Number(guest.potentialBudgetLimit).toLocaleString()}
                              </strong>
                              <span className="budget-flex-tag">{guest.budgetFlexibility}</span>
                            </>
                          ) : (
                            <span className="budget-tbd-tag">Undecided / Open</span>
                          )}
                        </td>

                        <td className="commission-cell">
                          {Number(guest.estimatedCommission) > 0 ? (
                            <>
                              <strong className="commission-value">
                                {guest.currency} {Number(guest.estimatedCommission).toLocaleString()}
                              </strong>
                              <small>{activeAgent.commissionRate}% rate</small>
                            </>
                          ) : (
                            <span className="comm-tbd-tag">TBD</span>
                          )}
                        </td>

                        <td className="status-cell">
                          <span className={`status-pill ${stageBadgeClass(guest.status)}`}>
                            {guest.status}
                          </span>
                        </td>

                        <td className="actions-cell" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className="action-link-btn"
                            onClick={() => {
                              setSelectedGuest(guest);
                              setIsDrawerOpen(true);
                            }}
                          >
                            View & Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Touch-Friendly Lead Cards (<= 768px) */}
            <div className="agent-mobile-cards-list">
              {filteredGuests.map((guest) => (
                <article
                  key={guest.reference}
                  className="agent-guest-mobile-card"
                  onClick={() => {
                    setSelectedGuest(guest);
                    setIsDrawerOpen(true);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      setSelectedGuest(guest);
                      setIsDrawerOpen(true);
                    }
                  }}
                >
                  <div className="card-lead-head">
                    <div className="card-lead-ref-group">
                      <span className="ref-tag">{guest.reference}</span>
                      <span className="priority-dot-wrap">
                        <span className={`dot priority-${guest.priority.toLowerCase()}`} />
                        {guest.priority}
                      </span>
                    </div>
                    <span className={`status-pill ${stageBadgeClass(guest.status)}`}>
                      {guest.status}
                    </span>
                  </div>

                  <div className="card-lead-guest">
                    <h4>{guest.guestName}</h4>
                    <div className="card-lead-guest-meta">
                      <span><Globe size={13} /> {guest.guestCountry}</span>
                      <span><Users size={13} /> {guest.travelersCount} Travelers</span>
                    </div>
                  </div>

                  <div className="card-lead-pkg">
                    <div className="pkg-name-row">
                      <span className={`pkg-name ${!guest.packageSlug ? "open-lead-text" : ""}`}>
                        {guest.packageTitle}
                      </span>
                      {guest.packageSlug ? (
                        <span className="accommodation-badge">
                          {guest.accommodationTier || "Boutique Luxury"}
                        </span>
                      ) : (
                        <span className="open-lead-pill">Open Lead</span>
                      )}
                    </div>
                    <div className="card-lead-dates">
                      <Calendar size={13} />
                      <span>{guest.startDate || "Flexible dates"} · {guest.durationDays > 0 ? `${guest.durationDays} Days` : "Open duration"}</span>
                    </div>
                  </div>

                  <div className="card-lead-metrics">
                    <div className="card-lead-metric-item">
                      <span className="metric-label">Budget Limit</span>
                      {Number(guest.potentialBudgetLimit) > 0 ? (
                        <strong className="budget-value">
                          {guest.currency} {Number(guest.potentialBudgetLimit).toLocaleString()}
                          <span className="budget-flex-tag">{guest.budgetFlexibility}</span>
                        </strong>
                      ) : (
                        <span className="budget-tbd-tag">Undecided</span>
                      )}
                    </div>

                    <div className="card-lead-metric-item comm-item">
                      <span className="metric-label">Est. Commission</span>
                      {Number(guest.estimatedCommission) > 0 ? (
                        <strong className="commission-value">
                          {guest.currency} {Number(guest.estimatedCommission).toLocaleString()}
                          <small className="comm-rate-sub">{activeAgent.commissionRate}%</small>
                        </strong>
                      ) : (
                        <span className="comm-tbd-tag">TBD</span>
                      )}
                    </div>
                  </div>

                  <div className="card-lead-footer">
                    <button
                      type="button"
                      className="button button-outline action-btn-mobile"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedGuest(guest);
                        setIsDrawerOpen(true);
                      }}
                    >
                      <span>View & Edit Lead Details</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Featured B2B Packages for Quick Registration */}
      <section className="agent-packages-quick-grid">
        <div className="section-head">
          <div>
            <h2>Top Recommended Packages for Travel Trade</h2>
            <p>Popular curated Sri Lanka journeys yielding premier guest satisfaction and high commission returns.</p>
          </div>
          <Link href="/agent/packages" className="view-all-link">
            <span>View Full B2B Catalog ({allTours.length} packages)</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="packages-card-row">
          {allTours.slice(0, 3).map((tour) => {
            const estComm = Math.round(tour.price * 2 * (activeAgent.commissionRate / 100));
            return (
              <article key={tour.slug} className="agent-package-card">
                <div className="card-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tour.image} alt={tour.title} />
                  <span className="card-duration-badge">{tour.duration} Days</span>
                </div>
                <div className="card-body">
                  <span className="card-eyebrow">{tour.eyebrow}</span>
                  <h3>{tour.title}</h3>
                  <p>{tour.blurb}</p>

                  <div className="card-b2b-pricing">
                    <div>
                      <small>Starting Base Rate</small>
                      <strong>${tour.price} <span className="pax">/ pax</span></strong>
                    </div>
                    <div className="comm-box">
                      <small>Est. Commission (2 pax)</small>
                      <strong className="comm-highlight">${estComm}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="button button-outline card-cta"
                    onClick={() => openRegisterForPackage(tour.slug)}
                  >
                    <Plus size={15} />
                    <span>Register Guest for this Package</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Register Guest Modal */}
      <RegisterGuestModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        activeAgent={activeAgent}
        initialPackageSlug={preselectedPackage}
        onGuestRegistered={handleGuestCreated}
      />

      {/* Guest Detail Drawer */}
      <GuestDetailDrawer
        guest={selectedGuest}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onUpdateGuest={handleGuestUpdated}
      />
    </div>
  );
}
