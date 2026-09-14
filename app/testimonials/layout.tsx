import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://serendib-journeys-prototype.alokadevapriya.workers.dev";

export const metadata: Metadata = {
  title: "Traveller Stories & Testimonials | Serendib Journeys",
  description:
    "Read genuine reviews and stories from travellers who explored Sri Lanka with Serendib Journeys. Unhurried private itineraries, licensed chauffeur-guides, and 5-star hospitality.",
  alternates: {
    canonical: "/testimonials",
  },
  openGraph: {
    title: "Client Testimonials & Guest Reviews | Serendib Journeys Sri Lanka",
    description:
      "Explore verified reviews and authentic stories from travellers who discovered Sri Lanka through local eyes.",
    url: `${SITE_URL}/testimonials`,
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Serendib Journeys - Traveller Testimonials",
      },
    ],
  },
};

export default function TestimonialsLayout({ children }: { children: React.ReactNode }) {
  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Testimonials",
        item: `${SITE_URL}/testimonials`,
      },
    ],
  };

  const aggregateRatingSchema = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${SITE_URL}/#agency`,
    name: "Serendib Journeys",
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.95",
      reviewCount: "350",
      bestRating: "5",
      worstRating: "1",
    },
  };

  return (
    <>
      <JsonLd schema={[breadcrumbsSchema, aggregateRatingSchema]} />
      {children}
    </>
  );
}
