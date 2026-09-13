import Link from "next/link";
import { ArrowRight, Check, MapPin, Star } from "lucide-react";
import { RelatedToursList } from "@/components/related-tours-list";
import { guides } from "@/lib/data";

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = guides.find((g) => g.slug === slug) ?? guides[0];
  const firstName = guide.name.split(" ")[0];

  return (
    <main>
      <section className="guide-detail">
        <div className="guide-portrait" style={{ background: guide.color }}>
          {guide.initials}
        </div>
        <div className="guide-bio">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">
              /
            </span>
            <Link href="/guides">Guides</Link>
            <span className="breadcrumb-sep" aria-hidden="true">
              /
            </span>
            <span>{firstName}</span>
          </nav>
          <p className="kicker meta-item">
            <MapPin size={13} aria-hidden="true" />
            {guide.base}, Sri Lanka
          </p>
          <h1>{guide.name}</h1>
          <p className="guide-role">
            <b>{guide.role}</b>
          </p>
          <p className="guide-copy">{guide.bio}</p>
          <div className="guide-stat-row">
            <div>
              <b>{guide.rating}</b>
              <span className="meta-item">
                <Star size={12} fill="currentColor" aria-hidden="true" />
                guest rating
              </span>
            </div>
            <div>
              <b>{guide.reviews}</b>
              <span>traveller reviews</span>
            </div>
            <div>
              <b>{guide.years}</b>
              <span>years guiding</span>
            </div>
          </div>
          <p className="guide-verified meta-item">
            <Check size={15} aria-hidden="true" /> Verified identity & guide credentials
          </p>
          <div className="guide-tags">
            {guide.languages.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </div>
          <Link href="/booking" className="button button-dark">
            Ask for {firstName} <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <RelatedToursList guideFirstName={firstName} />
    </main>
  );
}
