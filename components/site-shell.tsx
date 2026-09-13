"use client";

import Link from "@/components/ui/link";
import { usePathname } from "next/navigation";
import { Compass, Menu, MessageCircle, X } from "lucide-react";
import { useState } from "react";

const links = [
  ["Tours", "/tours"],
  ["Destinations", "/destinations"],
  ["Local guides", "/guides"],
  ["Trip planner", "/planner"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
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
        <Link className="text-link desktop-only" href="/admin">
          Admin demo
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
          <Link href="/admin" onClick={() => setOpen(false)}>
            Admin demo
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
  if (path.startsWith("/admin")) return null;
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
      </div>
      <div>
        <b>Plan</b>
        <Link href="/planner">Custom trip</Link>
        <Link href="/booking">Booking demo</Link>
        <Link href="/admin">Admin demo</Link>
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
        <span>Prototype · Dummy data</span>
      </div>
    </footer>
  );
}

export function WhatsAppButton() {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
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
