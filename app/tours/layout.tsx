import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://serendib-journeys-prototype.alokadevapriya.workers.dev";

export const metadata: Metadata = {
  title: "Private Sri Lanka Tours & Tailor-Made Itineraries",
  description:
    "Explore curated private Sri Lanka journeys. UNESCO ancient wonders, central tea highlands, Yala wildlife safaris, and secluded southern beaches with verified local chauffeur-guides.",
  alternates: {
    canonical: "/tours",
  },
  openGraph: {
    title: "Private Sri Lanka Tours & Tailor-Made Itineraries | Serendib Journeys",
    description:
      "Handcrafted private itineraries across Sri Lanka with licensed local chauffeur-guides, boutique stays, and flexible pacing.",
    url: `${SITE_URL}/tours`,
    type: "website",
  },
};

export default function ToursLayout({ children }: { children: React.ReactNode }) {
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
        name: "Tours",
        item: `${SITE_URL}/tours`,
      },
    ],
  };

  return (
    <>
      <JsonLd schema={breadcrumbsSchema} />
      {children}
    </>
  );
}
