"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Calendar,
  DollarSign,
  Download,
  Filter,
  Globe,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import {
  defaultPotentialGuests,
  defaultTravelAgents,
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

export default function AgentGuestsPage() {
  const [activeAgent, setActiveAgent] = useState<TravelAgent>(defaultTravelAgents[0]);
  const [guests, setGuests] = useState<PotentialGuestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStage, setSelectedStage] = useState("all");
  const [selectedCurrency, setSelectedCurrency] = useState("all");

  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<PotentialGuestItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const authRes = await fetch("/api/agent/auth");
      const authData = await authRes.json();
      if (authData.agent) setActiveAgent(authData.agent);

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

  const filteredGuests = useMemo(() => {
    return guests.filter((g) => {
      const matchesStage = selectedStage === "all" || g.status.toLowerCase() === selectedStage.toLowerCase();
      const matchesCurrency = selectedCurrency === "all" || g.currency === selectedCurrency;
      const matchesSearch =
        !searchQuery.trim() ||
        g.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.guestCountry.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.packageTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.guestEmail.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStage && matchesCurrency && matchesSearch;
    });
  }, [guests, selectedStage, selectedCurrency, searchQuery]);

  function handleGuestCreated(newGuest: PotentialGuestItem) {
    setGuests((prev) => [newGuest, ...prev]);
  }

  function handleGuestUpdated(updated: PotentialGuestItem) {
    setGuests((prev) => prev.map((g) => (g.reference === updated.reference ? updated : g)));
    setSelectedGuest(updated);
  }

  return (
    <div className="agent-guests-page">
      <header className="page-title-banner">
        <div>
          <div className="agent-tag-pill">
            <Users size={13} />
            <span>Lead & Inquiry Management</span>
          </div>
          <h1>Registered Potential Guests</h1>
          <p>
            Track your agency's client registrations, package choices, potential budget limits, and commission yields.
          </p>
        </div>

        <div className="title-banner-actions">
          <button
            type="button"
            className="refresh-btn"
            onClick={loadData}
            title="Refresh list"
          >
            <RefreshCw size={15} className={loading ? "spin" : ""} />
          </button>
          <button
            type="button"
            className="button button-gold-cta"
            onClick={() => setIsRegisterOpen(true)}
          >
            <Plus size={16} />
            <span>Register Potential Guest</span>
          </button>
        </div>
      </header>

      {/* Filter and Search Bar */}
      <div className="agent-table-controls">
        <div className="table-search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search by name, email, country, package, or reference..."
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
            All Leads ({guests.length})
          </button>
          <button
            type="button"
            className={`filter-tab ${selectedStage === "new prospect" ? "active" : ""}`}
            onClick={() => setSelectedStage("new prospect")}
          >
            New Prospect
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

      {/* Guests Table */}
      {filteredGuests.length === 0 ? (
        <div className="agent-empty-box">
          <Users size={40} />
          <h3>No matching guest inquiries found</h3>
          <p>Try clearing your filters or search keywords, or register a new client.</p>
          <button
            type="button"
            className="button button-gold-cta"
            onClick={() => setIsRegisterOpen(true)}
          >
            <Plus size={16} />
            <span>Register New Potential Guest</span>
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
                    <th>Guest / Lead</th>
                    <th>Contact Info</th>
                    <th>Package Details</th>
                    <th>Target Dates</th>
                    <th>Potential Budget Limit</th>
                    <th>Est. Commission</th>
                    <th>Stage</th>
                    <th>Actions</th>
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

                      <td className="contact-cell">
                        <span className="email-text">{guest.guestEmail || "No email"}</span>
                        <small className="phone-text">{guest.guestPhone || "No phone provided"}</small>
                      </td>

                      <td className="package-cell">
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
                          Details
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
                  {(guest.guestEmail || guest.guestPhone) && (
                    <div className="card-lead-contact-line">
                      {guest.guestEmail && <span>{guest.guestEmail}</span>}
                      {guest.guestEmail && guest.guestPhone && <span>·</span>}
                      {guest.guestPhone && <span>{guest.guestPhone}</span>}
                    </div>
                  )}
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

      {/* Modals */}
      <RegisterGuestModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        activeAgent={activeAgent}
        onGuestRegistered={handleGuestCreated}
      />

      <GuestDetailDrawer
        guest={selectedGuest}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onUpdateGuest={handleGuestUpdated}
      />
    </div>
  );
}
