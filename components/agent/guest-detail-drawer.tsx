"use client";

import { useState } from "react";
import { type PotentialGuestItem } from "@/lib/data";
import {
  Calendar,
  CheckCircle2,
  DollarSign,
  Edit3,
  Globe,
  Mail,
  MapPin,
  Phone,
  Shield,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";

interface GuestDetailDrawerProps {
  guest: PotentialGuestItem | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateGuest?: (updated: PotentialGuestItem) => void;
}

const STAGES = [
  "New Prospect",
  "Proposal Sent",
  "Under Review",
  "Confirmed",
  "On Hold",
  "Lost",
] as const;

export function GuestDetailDrawer({
  guest,
  isOpen,
  onClose,
  onUpdateGuest,
}: GuestDetailDrawerProps) {
  const [currentStatus, setCurrentStatus] = useState<string>("New Prospect");
  const [currentBudget, setCurrentBudget] = useState<number>(3500);
  const [notes, setNotes] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync state only when a different guest is loaded
  const [loadedGuestRef, setLoadedGuestRef] = useState<string | null>(null);
  if (guest && guest.reference !== loadedGuestRef) {
    setLoadedGuestRef(guest.reference);
    setCurrentStatus(guest.status);
    setCurrentBudget(guest.potentialBudgetLimit);
    setNotes(guest.notes || "");
  }

  if (!isOpen || !guest) return null;

  async function handleSaveStatus() {
    setIsSaving(true);
    try {
      const res = await fetch("/api/agent/guests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: guest?.reference,
          status: currentStatus,
          potentialBudgetLimit: currentBudget,
          notes,
        }),
      });
      const data = await res.json();
      if (res.ok && data.guest) {
        setSaveSuccess(true);
        if (onUpdateGuest) onUpdateGuest(data.guest);
        setTimeout(() => setSaveSuccess(false), 2000);
      }
    } catch (err) {
      console.error("Failed to update guest:", err);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="agent-drawer-overlay" role="dialog" aria-modal="true">
      <div className="agent-drawer-backdrop" onClick={onClose} />
      <div className="agent-drawer-content">
        <header className="agent-drawer-header">
          <div>
            <div className="drawer-ref-pill">
              <Sparkles size={13} />
              <span>Reference: {guest.reference}</span>
            </div>
            <h2>{guest.guestName}</h2>
            <p className="drawer-agency-meta">
              Registered by {guest.agentName} · {guest.agencyName} ({guest.agentId})
            </p>
          </div>
          <button className="agent-modal-close" onClick={onClose} aria-label="Close drawer">
            <X size={20} />
          </button>
        </header>

        <div className="agent-drawer-body">
          {/* Quick Stage Bar */}
          <div className="drawer-section">
            <h4>Pipeline Stage</h4>
            <div className="stage-selector-pills">
              {STAGES.map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`stage-pill ${currentStatus === st ? "active" : ""}`}
                  onClick={() => setCurrentStatus(st)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Budget Limit & Commission Highlight */}
          <div className="drawer-section budget-highlight-card">
            <div className="budget-row">
              <div>
                <span className="budget-label">Potential Budget Limit</span>
                <div className="budget-editable">
                  <span>{guest.currency}</span>
                  <input
                    type="number"
                    value={currentBudget}
                    onChange={(e) => setCurrentBudget(Number(e.target.value))}
                    className="budget-edit-input"
                  />
                </div>
                <small className="budget-flex">
                  {currentBudget > 0 ? `Flexibility: ${guest.budgetFlexibility}` : "Budget open / Undecided"}
                </small>
              </div>
              <div className="commission-summary-box">
                <span className="comm-label">Est. Agent Commission</span>
                <strong className="comm-value">
                  {currentBudget > 0 ? `${guest.currency} ${Math.round(currentBudget * 0.12).toLocaleString()}` : "TBD"}
                </strong>
                <small>{currentBudget > 0 ? "Based on tier rate" : "Calculates when budget set"}</small>
              </div>
            </div>
          </div>

          {/* Package Details */}
          <div className="drawer-section">
            <h4>Travel Package Details</h4>
            {guest.packageSlug ? (
              <div className="drawer-package-card">
                <div className="package-head">
                  <strong>{guest.packageTitle}</strong>
                  {guest.durationDays > 0 && <span className="days-badge">{guest.durationDays} Days</span>}
                </div>
                <div className="package-specs">
                  <div>
                    <small>Accommodation Standard</small>
                    <p>{guest.accommodationTier || "Not specified"}</p>
                  </div>
                  <div>
                    <small>Expected Start Date</small>
                    <p>{guest.startDate || "Flexible / TBD"}</p>
                  </div>
                  <div>
                    <small>Travellers</small>
                    <p>
                      {guest.travelersCount} Guests ({guest.adults} Adults, {guest.children} Children)
                    </p>
                  </div>
                </div>

                {guest.specialInterests && guest.specialInterests.length > 0 && (
                  <div className="package-interests">
                    <small>Selected Guest Interests:</small>
                    <div className="interests-tags">
                      {guest.specialInterests.map((interest, idx) => (
                        <span key={idx} className="interest-tag">
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flexible-skip-notice">
                <span>No package attached yet (Open customer lead). You can tailor an itinerary when ready.</span>
              </div>
            )}
          </div>

          {/* Contact Details */}
          <div className="drawer-section">
            <h4>Guest Contact Details</h4>
            <div className="drawer-contact-list">
              {guest.guestEmail ? (
                <div className="contact-item">
                  <Mail size={15} />
                  <a href={`mailto:${guest.guestEmail}`}>{guest.guestEmail}</a>
                </div>
              ) : (
                <div className="contact-item">
                  <Mail size={15} />
                  <span style={{ color: "#94a3b8" }}>No email provided</span>
                </div>
              )}
              {guest.guestPhone ? (
                <div className="contact-item">
                  <Phone size={15} />
                  <a href={`tel:${guest.guestPhone}`}>{guest.guestPhone}</a>
                </div>
              ) : (
                <div className="contact-item">
                  <Phone size={15} />
                  <span style={{ color: "#94a3b8" }}>No phone provided</span>
                </div>
              )}
              <div className="contact-item">
                <Globe size={15} />
                <span>{guest.guestCountry || "Not specified"}</span>
              </div>
            </div>
          </div>

          {/* Notes & Actions */}
          <div className="drawer-section">
            <h4>Agent Notes & Itinerary Requests</h4>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add client preferences, flight numbers, or proposal adjustments..."
              className="drawer-notes-input"
            />
          </div>
        </div>

        <footer className="agent-drawer-footer">
          {saveSuccess && (
            <span className="save-success-indicator">
              <CheckCircle2 size={16} /> Saved!
            </span>
          )}
          <button
            type="button"
            className="button button-outline"
            onClick={onClose}
          >
            Close
          </button>
          <button
            type="button"
            className="button button-dark"
            onClick={handleSaveStatus}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Update Potential Guest"}
          </button>
        </footer>
      </div>
    </div>
  );
}
