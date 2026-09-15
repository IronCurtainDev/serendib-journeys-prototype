"use client";

import Link from "@/components/ui/link";
import { usePathname } from "next/navigation";
import { Briefcase, Compass, Menu, MessageCircle, X } from "lucide-react";
import { useState } from "react";

const links = [
  ["Tours", "/tours"],
  ["Destinations", "/destinations"],
  ["Local guides", "/guides"],
  ["Testimonials", "/testimonials"],
  ["Trip planner", "/planner"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  if (path.startsWith("/admin") || path.startsWith("/agent")) return null;
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Serendib Journeys home">
        <span className="brand-mark">
          <Compass size={19} strokeWidth={1.75} />
        </span>
        <span>
          SERENDIB <b>JOURNEYS</b>
        </span>
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {links.map(([label, href]) => (
          <Link key={href} href={href} className={path === href || path.startsWith(`${href}/`) ? "active" : ""}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="header-actions">
        <Link className="agent-portal-header-btn desktop-only" href="/agent/login" title="Travel Agent & B2B Partner Portal">
          <Briefcase size={14} />
          <span>Agent Portal</span>
        </Link>
        <Link className="button button-dark desktop-only" href="/planner">
          Plan my trip
        </Link>
        <button
          className="icon-button mobile-only"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Open navigation"
        >
          {open ? <X strokeWidth={1.75} /> : <Menu strokeWidth={1.75} />}
        </button>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {links.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <Link
            href="/agent/login"
            className="agent-portal-mobile-link"
            onClick={() => setOpen(false)}
            style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--forest, #183B2B)", fontWeight: 600 }}
          >
            <Briefcase size={16} />
            <span>Travel Agent Portal</span>
          </Link>
          <Link href="/planner" className="button button-dark" onClick={() => setOpen(false)} style={{ marginTop: "0.75rem" }}>
            Plan my trip
          </Link>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const path = usePathname();
  if (path.startsWith("/admin") || path.startsWith("/agent")) return null;
  return (
    <footer className="footer">
      <div>
        <div className="footer-brand">
          SERENDIB
          <br />
          <span>JOURNEYS</span>
        </div>
        <p>Private journeys, thoughtfully designed and locally guided across Sri Lanka.</p>
      </div>
      <div>
        <b>Explore</b>
        <Link href="/tours">All tours</Link>
        <Link href="/destinations">Destinations</Link>
        <Link href="/guides">Local guides</Link>
        <Link href="/testimonials">Guest stories</Link>
      </div>
      <div>
        <b>Plan & Trade</b>
        <Link href="/planner">Custom trip</Link>
        <Link href="/booking">Book a journey</Link>
        <Link href="/agent/login" style={{ color: "#c88e4e", fontWeight: 600 }}>
          Travel Agent Portal &rarr;
        </Link>
      </div>
      <div>
        <b>Talk to us</b>
        <a href="mailto:hello@serendibjourneys.lk">hello@serendibjourneys.lk</a>
        <a href="tel:+94115550184">+94 11 555 0184</a>
      </div>
      <div className="footer-bottom">
        <span>
          © 2026 Serendib Journeys ·{" "}
          <a
            href="https://www.cyberpilum.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-credit"
          >
            CyberPilum
          </a>
        </span>
        <span>
          <Link href="/agent/login" style={{ color: "inherit", opacity: 0.85, textDecoration: "none", marginRight: "12px", fontWeight: 600 }}>
            Agent Portal
          </Link>{" "}
          · Prototype ·{" "}
          <Link href="/admin" style={{ color: "inherit", opacity: 0.5, textDecoration: "none" }}>
            Admin
          </Link>
        </span>
      </div>
    </footer>
  );
}

export function WhatsAppButton() {
  const path = usePathname();
  if (path.startsWith("/admin") || path.startsWith("/agent")) return null;
  return (
    <a
      className="whatsapp"
      href="https://wa.me/94115550184?text=Hello%2C%20I%27d%20like%20help%20planning%20a%20Sri%20Lanka%20trip."
      aria-label="Chat with a trip expert"
    >
      <MessageCircle size={19} strokeWidth={1.75} />
      <span>Trip help</span>
    </a>
  );
}
