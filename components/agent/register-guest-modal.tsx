"use client";

import { useEffect, useState } from "react";
import { tours as allTours, type Tour, type TravelAgent } from "@/lib/data";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  DollarSign,
  Globe,
  HelpCircle,
  Info,
  MapPin,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";

interface RegisterGuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGuestRegistered?: (newGuest: any) => void;
  activeAgent: TravelAgent;
  initialPackageSlug?: string;
}

const ACCOMMODATION_TIERS = [
  { id: "Ultra-Luxury Boutique Villas", label: "Ultra-Luxury Boutique Villas", desc: "Private pools, butler service, estate bungalows" },
  { id: "5-Star Heritage & Safari Lodges", label: "5-Star Heritage & Safari Lodges", desc: "Colonial mansions, premier luxury tented camps" },
  { id: "4-Star Scenic & Beach Retreats", label: "4-Star Scenic & Beach Retreats", desc: "Premium boutique coastal & hillside hotels" },
  { id: "Eco-Luxury & Nature Escapes", label: "Eco-Luxury & Nature Escapes", desc: "Sustainable cloud forest lodges & treehouses" },
];

const INTEREST_TAGS = [
  "Wildlife & Safaris",
  "Scenic Highland Train",
  "Ancient Culture & Sigiriya",
  "Tea Plantations",
  "Ayurveda & Wellness",
  "Coastal & Surfing",
  "Culinary & Food Walks",
  "Birdwatching & Hiking",
  "Photography Focus",
];

const CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "GBP", symbol: "£" },
  { code: "EUR", symbol: "€" },
  { code: "AUD", symbol: "A$" },
];

export function RegisterGuestModal({
  isOpen,
  onClose,
  onGuestRegistered,
  activeAgent,
  initialPackageSlug,
}: RegisterGuestModalProps) {
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestCountry, setGuestCountry] = useState("United Kingdom");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [startDate, setStartDate] = useState("");

  // Flexible Package Selection (Optional)
  const [attachPackage, setAttachPackage] = useState(Boolean(initialPackageSlug));
  const [selectedTourSlug, setSelectedTourSlug] = useState(initialPackageSlug || "");
  const [accommodationTier, setAccommodationTier] = useState(ACCOMMODATION_TIERS[0].id);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  // Flexible Budget Limit (Optional)
  const [specifyBudget, setSpecifyBudget] = useState(true);
  const [potentialBudgetLimit, setPotentialBudgetLimit] = useState<number | "">(3500);
  const [currency, setCurrency] = useState("USD");
  const [budgetFlexibility, setBudgetFlexibility] = useState<"Strict" | "Moderate" | "Flexible">("Moderate");

  const [priority, setPriority] = useState<"Low" | "Medium" | "High" | "VIP">("Medium");
  const [status, setStatus] = useState<"New Prospect" | "Proposal Sent" | "Under Review" | "Confirmed" | "On Hold">("New Prospect");
  const [notes, setNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState(false);

  useEffect(() => {
    if (initialPackageSlug) {
      setSelectedTourSlug(initialPackageSlug);
      setAttachPackage(true);
    }
  }, [initialPackageSlug]);

  if (!isOpen) return null;

  const selectedTour: Tour | undefined = selectedTourSlug ? allTours.find((t) => t.slug === selectedTourSlug) : undefined;

  // Dynamic commission calculation
  const commissionRate = activeAgent?.commissionRate || 12.0;
  const numBudget = specifyBudget && potentialBudgetLimit ? Number(potentialBudgetLimit) : 0;
  const estimatedCommission = numBudget > 0 ? Math.round(numBudget * (commissionRate / 100)) : 0;
  const basePackageEstimate = selectedTour ? selectedTour.price * (adults + children * 0.7) : 0;

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!guestName.trim()) {
      setErrorMsg("Please provide at least the guest or customer name.");
      return;
    }

    setIsSubmitting(true);
    try {
      const packageSlug = attachPackage && selectedTourSlug ? selectedTourSlug : "";
      const packageTitle = attachPackage && selectedTour
        ? selectedTour.title
        : "No package selected (Open Inquiry)";

      const payload = {
        agentId: activeAgent.agentCode,
        agentName: activeAgent.name,
        agencyName: activeAgent.agencyName,
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        guestPhone: guestPhone.trim(),
        guestCountry: guestCountry.trim() || "United Kingdom",
        travelersCount: adults + children,
        adults,
        children,
        startDate: startDate || "Flexible / TBD",
        durationDays: selectedTour?.duration || 0,
        packageSlug,
        packageTitle,
        packageCustomizations: attachPackage ? {
          accommodationTier,
          basePackagePrice: selectedTour?.price,
          currency,
        } : {},
        accommodationTier: attachPackage ? accommodationTier : "Not specified",
        specialInterests: attachPackage ? selectedInterests : [],
        potentialBudgetLimit: numBudget,
        currency,
        budgetFlexibility,
        estimatedCommission,
        priority,
        status,
        notes,
      };

      const res = await fetch("/api/agent/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to register potential guest");
      }

      setSuccessMsg(true);
      if (onGuestRegistered) {
        onGuestRegistered(data.guest);
      }

      setTimeout(() => {
        setSuccessMsg(false);
        onClose();
      }, 1400);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error submitting inquiry");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="agent-modal-overlay" role="dialog" aria-modal="true">
      <div className="agent-modal-backdrop" onClick={onClose} />
      <div className="agent-modal-dialog">
        <header className="agent-modal-header">
          <div>
            <div className="agent-badge-pill">
              <Sparkles size={13} />
              <span>B2B Partner Lead Intake</span>
            </div>
            <h2>Register Potential Customer</h2>
            <p>
              Save new customer inquiries flexibly with or without packages, travel dates, or budget limits.
            </p>
          </div>
          <button
            className="agent-modal-close"
            onClick={onClose}
            aria-label="Close registration modal"
          >
            <X size={20} />
          </button>
        </header>

        {successMsg ? (
          <div className="agent-modal-success">
            <div className="success-icon-wrap">
              <CheckCircle2 size={48} />
            </div>
            <h3>Customer Saved Successfully!</h3>
            <p>
              <strong>{guestName}</strong> has been logged to your agency pipeline.
            </p>
            <div className="success-stats">
              {attachPackage && selectedTour ? (
                <span>Package: <b>{selectedTour.title}</b></span>
              ) : (
                <span>Status: <b>Open Lead (No package attached)</b></span>
              )}
              {numBudget > 0 ? (
                <span>Est. Commission: <b>{currency} {estimatedCommission.toLocaleString()} ({commissionRate}%)</b></span>
              ) : (
                <span>Budget: <b>Undecided / Open</b></span>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="agent-modal-form">
            {errorMsg && (
              <div className="agent-form-error" role="alert">
                {errorMsg}
              </div>
            )}

            {/* Section 1: Customer Information */}
            <fieldset className="agent-form-section">
              <legend>
                <User size={16} />
                <span>1. Customer / Guest Information</span>
              </legend>

              <div className="agent-form-grid">
                <div className="agent-form-field">
                  <label htmlFor="guestName">Customer / Party Name *</label>
                  <input
                    id="guestName"
                    type="text"
                    required
                    placeholder="e.g. John Doe, Miller Family, or Sarah Vance"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                  />
                </div>

                <div className="agent-form-field">
                  <label htmlFor="guestEmail">Email Address (Optional)</label>
                  <input
                    id="guestEmail"
                    type="email"
                    placeholder="e.g. client@example.com"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                  />
                </div>

                <div className="agent-form-field">
                  <label htmlFor="guestPhone">Phone / WhatsApp (Optional)</label>
                  <input
                    id="guestPhone"
                    type="tel"
                    placeholder="e.g. +44 7700 900123"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                  />
                </div>

                <div className="agent-form-field">
                  <label htmlFor="guestCountry">Country / City (Optional)</label>
                  <input
                    id="guestCountry"
                    type="text"
                    placeholder="e.g. United Kingdom, Germany, Australia"
                    value={guestCountry}
                    onChange={(e) => setGuestCountry(e.target.value)}
                  />
                </div>

                <div className="agent-form-field">
                  <label>Estimated Travellers (Optional)</label>
                  <div className="agent-counter-row">
                    <div className="agent-counter-col">
                      <span className="counter-label">Adults</span>
                      <div className="counter-controls">
                        <button
                          type="button"
                          onClick={() => setAdults((prev) => Math.max(1, prev - 1))}
                        >
                          -
                        </button>
                        <span>{adults}</span>
                        <button
                          type="button"
                          onClick={() => setAdults((prev) => prev + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="agent-counter-col">
                      <span className="counter-label">Children</span>
                      <div className="counter-controls">
                        <button
                          type="button"
                          onClick={() => setChildren((prev) => Math.max(0, prev - 1))}
                        >
                          -
                        </button>
                        <span>{children}</span>
                        <button
                          type="button"
                          onClick={() => setChildren((prev) => prev + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="agent-form-field">
                  <label htmlFor="startDate">Target Travel Dates (Optional)</label>
                  <input
                    id="startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                  <small className="field-hint">Leave blank if dates are open or undecided</small>
                </div>
              </div>
            </fieldset>

            {/* Section 2: Package Details (Optional) */}
            <fieldset className="agent-form-section">
              <legend>
                <Briefcase size={16} />
                <span>2. Travel Package & Itinerary (Optional)</span>
              </legend>

              <div className="flexible-toggle-row">
                <label className="checkbox-toggle-label">
                  <input
                    type="checkbox"
                    checked={attachPackage}
                    onChange={(e) => {
                      setAttachPackage(e.target.checked);
                      if (e.target.checked && !selectedTourSlug) {
                        setSelectedTourSlug("island-signature-journey");
                      }
                    }}
                  />
                  <span>Attach a specific tour package now</span>
                </label>
                <span className="optional-hint">
                  {attachPackage ? "Package details selected below" : "Skipping package (Saving as open inquiry)"}
                </span>
              </div>

              {attachPackage ? (
                <>
                  <div className="agent-form-field full-width" style={{ marginTop: "0.85rem" }}>
                    <label htmlFor="packageSlug">Choose Tour Package</label>
                    <select
                      id="packageSlug"
                      value={selectedTourSlug}
                      onChange={(e) => setSelectedTourSlug(e.target.value)}
                      className="agent-select"
                    >
                      <option value="">— No specific package / Custom circuit —</option>
                      {allTours.map((t) => (
                        <option key={t.slug} value={t.slug}>
                          {t.title} ({t.duration} Days · {t.style} · From ${t.price}/pax)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Selected Package Spotlight Card */}
                  {selectedTour && (
                    <div className="agent-package-spotlight">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={selectedTour.image} alt={selectedTour.title} className="spotlight-thumb" />
                      <div className="spotlight-details">
                        <div className="spotlight-meta">
                          <span className="spotlight-badge">{selectedTour.duration} Days</span>
                          <span className="spotlight-badge">{selectedTour.style}</span>
                          <span className="spotlight-route"><MapPin size={12} /> {selectedTour.destination}</span>
                        </div>
                        <h4>{selectedTour.title}</h4>
                        <p>{selectedTour.blurb}</p>
                        <div className="spotlight-pricing">
                          <span>Base retail: <b>${selectedTour.price} / pax</b></span>
                          <span>Est. base: <b>~${basePackageEstimate.toLocaleString()}</b></span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Accommodation Preference */}
                  <div className="agent-form-field full-width" style={{ marginTop: "1rem" }}>
                    <label>Accommodation Standard Preference (Optional)</label>
                    <div className="agent-tier-grid">
                      {ACCOMMODATION_TIERS.map((tier) => (
                        <label
                          key={tier.id}
                          className={`agent-tier-option ${accommodationTier === tier.id ? "selected" : ""}`}
                        >
                          <input
                            type="radio"
                            name="accommodationTier"
                            value={tier.id}
                            checked={accommodationTier === tier.id}
                            onChange={() => setAccommodationTier(tier.id)}
                          />
                          <div className="tier-info">
                            <strong>{tier.label}</strong>
                            <span>{tier.desc}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Special Interests */}
                  <div className="agent-form-field full-width" style={{ marginTop: "1rem" }}>
                    <label>Key Guest Interests (Optional)</label>
                    <div className="agent-chips-wrap">
                      {INTEREST_TAGS.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          className={`agent-chip ${selectedInterests.includes(tag) ? "active" : ""}`}
                          onClick={() => toggleInterest(tag)}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="flexible-skip-notice">
                  <Info size={16} />
                  <span>
                    No package selected. This customer will be saved as an <strong>Open Lead</strong>. You or your team can assign a package or design a custom journey later.
                  </span>
                </div>
              )}
            </fieldset>

            {/* Section 3: Potential Budget Limit (Optional) */}
            <fieldset className="agent-form-section highlight-section">
              <legend>
                <DollarSign size={16} />
                <span>3. Potential Budget Limit & Commission (Optional)</span>
              </legend>

              <div className="flexible-toggle-row">
                <label className="checkbox-toggle-label">
                  <input
                    type="checkbox"
                    checked={specifyBudget}
                    onChange={(e) => setSpecifyBudget(e.target.checked)}
                  />
                  <span>Specify customer budget limit</span>
                </label>
                <span className="optional-hint">
                  {specifyBudget ? "Calculating projected commission" : "Budget open / To be discussed"}
                </span>
              </div>

              {specifyBudget ? (
                <div className="agent-budget-commission-panel" style={{ marginTop: "0.85rem" }}>
                  <div className="budget-inputs-row">
                    <div className="agent-form-field budget-field">
                      <label htmlFor="budgetLimit">Potential Budget Limit (Optional)</label>
                      <div className="currency-input-group">
                        <select
                          value={currency}
                          onChange={(e) => setCurrency(e.target.value)}
                          className="currency-select"
                          aria-label="Currency"
                        >
                          {CURRENCIES.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.code} ({c.symbol})
                            </option>
                          ))}
                        </select>
                        <input
                          id="budgetLimit"
                          type="number"
                          min="0"
                          step="100"
                          placeholder="e.g. 3500"
                          value={potentialBudgetLimit}
                          onChange={(e) => setPotentialBudgetLimit(e.target.value === "" ? "" : Number(e.target.value))}
                          className="budget-input"
                        />
                      </div>
                      <small className="field-hint">
                        Approximate spending limit for accommodation, activities, and transport.
                      </small>
                    </div>

                    <div className="agent-form-field">
                      <label>Budget Flexibility</label>
                      <div className="flexibility-selector">
                        {(["Strict", "Moderate", "Flexible"] as const).map((f) => (
                          <button
                            key={f}
                            type="button"
                            className={`flex-btn ${budgetFlexibility === f ? "active" : ""}`}
                            onClick={() => setBudgetFlexibility(f)}
                          >
                            {f === "Strict" ? "Strict" : f === "Moderate" ? "Moderate" : "Flexible"}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Live Commission Yield Calculation Box */}
                  <div className="commission-calculator-box">
                    <div className="calculator-header">
                      <span>Agency Commission Yield</span>
                      <span className="tier-pill">{activeAgent.tier} ({commissionRate}%)</span>
                    </div>
                    <div className="calculator-values">
                      <div className="calc-item">
                        <small>Customer Budget</small>
                        <strong>
                          {numBudget > 0 ? `${currency} ${numBudget.toLocaleString()}` : "Not set"}
                        </strong>
                      </div>
                      <div className="calc-math">× {commissionRate}% =</div>
                      <div className="calc-item highlight">
                        <small>Est. Agency Earnings</small>
                        <strong className="commission-amount">
                          {numBudget > 0 ? `${currency} ${estimatedCommission.toLocaleString()}` : "TBD"}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flexible-skip-notice" style={{ marginTop: "0.85rem" }}>
                  <Info size={16} />
                  <span>
                    Budget left open. Commission yield will calculate automatically once a budget limit or quotation is attached.
                  </span>
                </div>
              )}
            </fieldset>

            {/* Section 4: Status & Notes */}
            <fieldset className="agent-form-section">
              <legend>
                <HelpCircle size={16} />
                <span>4. Pipeline Status & Client Notes</span>
              </legend>

              <div className="agent-form-grid">
                <div className="agent-form-field">
                  <label htmlFor="pipelineStatus">Pipeline Stage</label>
                  <select
                    id="pipelineStatus"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="agent-select"
                  >
                    <option value="New Prospect">New Prospect (Initial lead inquiry)</option>
                    <option value="Proposal Sent">Proposal Sent (Itinerary shared)</option>
                    <option value="Under Review">Under Review (Dates being verified)</option>
                    <option value="Confirmed">Confirmed (Ready for booking)</option>
                    <option value="On Hold">On Hold</option>
                  </select>
                </div>

                <div className="agent-form-field">
                  <label htmlFor="leadPriority">Lead Priority</label>
                  <select
                    id="leadPriority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="agent-select"
                  >
                    <option value="Low">Standard Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                    <option value="VIP">VIP / Luxury Client</option>
                  </select>
                </div>

                <div className="agent-form-field full-width">
                  <label htmlFor="agentNotes">Customer Notes & Requirements (Optional)</label>
                  <textarea
                    id="agentNotes"
                    rows={3}
                    placeholder="Enter any customer notes, preferences, destination wishes, or consultation points..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>
            </fieldset>

            <footer className="agent-modal-footer">
              <button
                type="button"
                className="button button-outline"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="button button-dark submit-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Saving Customer..." : "Save Customer Lead"}
              </button>
            </footer>
          </form>
        )}
      </div>
    </div>
  );
}
