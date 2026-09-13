"use client";

import Link from "@/components/ui/link";
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { tours } from "@/lib/data";
import { BrandSelect } from "@/components/brand-select";

const adultOptions = [
  { value: "1", label: "1 adult" },
  { value: "2", label: "2 adults" },
  { value: "3", label: "3 adults" },
  { value: "4", label: "4 adults" },
];

const countryOptions = [
  { value: "United Kingdom", label: "United Kingdom" },
  { value: "Germany", label: "Germany" },
  { value: "Australia", label: "Australia" },
  { value: "India", label: "India" },
];

const languageOptions = [
  { value: "English", label: "English" },
  { value: "German", label: "German" },
  { value: "French", label: "French" },
];

export default function BookingPage() {
  const [step, setStep] = useState(1);
  const [adults, setAdults] = useState(2);
  const [journey, setJourney] = useState(tours[0].slug);
  const [startDate, setStartDate] = useState("2026-10-18");
  const [firstName, setFirstName] = useState("Emma");
  const [lastName, setLastName] = useState("Roberts");
  const [email, setEmail] = useState("emma@example.com");
  const [phone, setPhone] = useState("+44 7700 900123");
  const [country, setCountry] = useState("United Kingdom");
  const [language, setLanguage] = useState("English");
  const [specialRequests, setSpecialRequests] = useState("");
  const [reference, setReference] = useState("SJ-1091");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dbSource, setDbSource] = useState<string | null>(null);

  const tour = tours.find((t) => t.slug === journey) ?? tours[0];
  const total = tour.price * adults;

  async function handleSubmit() {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tourSlug: tour.slug,
          tourTitle: tour.title,
          firstName,
          lastName,
          email,
          phone,
          country,
          preferredLanguage: language,
          startDate,
          adults,
          totalPrice: total,
          notes: specialRequests || null,
        }),
      });
      const data = await res.json();
      if (data.reference) {
        setReference(data.reference);
        setDbSource(data.source || "cloudflare-d1");
      }
      setStep(4);
    } catch (err) {
      console.error("Failed to submit booking:", err);
      // Still allow step progression
      setStep(4);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (step === 4) {
    return (
      <main className="booking-shell">
        <section className="booking-panel success-state">
          <div className="success-icon">
            <Check size={34} />
          </div>
          <p className="kicker">Request received</p>
          <h1>We&apos;ll check the details.</h1>
          <p>
            Your enquiry reference is <b>{reference}</b>.
            <br />
            A local trip designer will confirm guide, transport and stay
            availability within one business day.
          </p>
          <div className="summary-box">
            <b>{tour.title}</b>
            <p>
              {startDate} · {adults} travellers · Estimated {"$"}
              {total.toLocaleString()}
            </p>
          </div>
          <div className="form-actions" style={{ justifyContent: "center", gap: "12px", marginTop: "1.5rem" }}>
            <Link className="button button-dark" href="/tours">
              Explore more journeys
            </Link>
            <Link className="button button-outline" href="/">
              Return to home
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="booking-shell">
      <section className="booking-panel">
        <div className="steps">
          {[1, 2, 3].map((s) => (
            <span key={s} className={`step ${step >= s ? "active" : ""}`} />
          ))}
        </div>
        <p className="kicker">Step {step} of 3</p>
        {step === 1 && (
          <>
            <h1>Choose your trip details</h1>
            <div className="form-grid">
              <div className="field full">
                <label>Journey</label>
                <BrandSelect
                  value={journey}
                  onValueChange={setJourney}
                  options={tours.map((t) => ({ value: t.slug, label: t.title }))}
                  aria-label="Journey"
                />
              </div>
              <div className="field">
                <label>Start date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Adults</label>
                <BrandSelect
                  value={String(adults)}
                  onValueChange={(v) => setAdults(Number(v))}
                  options={adultOptions}
                  aria-label="Adults"
                />
              </div>
            </div>
            <div className="summary-box">
              <b>Estimated journey total</b>
              <p>
                {"$"}
                {total.toLocaleString()} · Final price confirmed with availability
              </p>
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <h1>Tell us who is travelling</h1>
            <div className="form-grid">
              <div className="field">
                <label>First name</label>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  required
                />
              </div>
              <div className="field">
                <label>Last name</label>
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  required
                />
              </div>
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                />
              </div>
              <div className="field">
                <label>WhatsApp / phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+44 7700 900123"
                />
              </div>
              <div className="field">
                <label>Country</label>
                <BrandSelect
                  value={country}
                  onValueChange={setCountry}
                  options={countryOptions}
                  aria-label="Country"
                />
              </div>
              <div className="field">
                <label>Preferred language</label>
                <BrandSelect
                  value={language}
                  onValueChange={setLanguage}
                  options={languageOptions}
                  aria-label="Preferred language"
                />
              </div>
              <div className="field full" style={{ gridColumn: "1 / -1" }}>
                <label>Special requests, dietary preferences, or flight notes (optional)</label>
                <textarea
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="e.g. Vegetarian/vegan meals, travelling with young children, need wheelchair accessible vehicle, window seats on scenic train..."
                  rows={3}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    border: "1px solid #d1d5db",
                    fontSize: "13px",
                    fontFamily: "inherit",
                    lineHeight: "1.4",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <h1>Review your request</h1>
            <div className="summary-box">
              <p className="eyebrow">Journey</p>
              <h3>{tour.title}</h3>
              <p>
                {startDate} · {adults} adults
              </p>
              <hr />
              <p className="eyebrow">Lead traveller</p>
              <p>{firstName} {lastName} · {email}</p>
              {phone && <p style={{ fontSize: "13px", color: "#666", margin: "2px 0 0" }}>WhatsApp: {phone}</p>}
              {specialRequests && (
                <>
                  <hr />
                  <p className="eyebrow">Special requests</p>
                  <p style={{ fontStyle: "italic", color: "#374151" }}>&ldquo;{specialRequests}&rdquo;</p>
                </>
              )}
              <hr />
              <div className="booking-total">
                <span>Estimated total</span>
                <b>
                  {"$"}
                  {total.toLocaleString()}
                </b>
              </div>
            </div>
            <p>
              <ShieldCheck size={16} /> This is a free availability request. No payment is taken now.
            </p>
          </>
        )}
        <div className="form-actions">
          {step > 1 ? (
            <button
              className="button button-outline"
              onClick={() => setStep(step - 1)}
              disabled={isSubmitting}
            >
              <ArrowLeft size={17} /> Back
            </button>
          ) : (
            <Link href={`/tours/${tour.slug}`} className="button button-outline">
              <ArrowLeft size={17} /> Tour
            </Link>
          )}
          <button
            className="button button-dark"
            onClick={step === 3 ? handleSubmit : () => setStep(step + 1)}
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Saving to Cloudflare D1..."
              : step === 3
              ? "Send request"
              : "Continue"}{" "}
            <ArrowRight size={17} />
          </button>
        </div>
      </section>
    </main>
  );
}
