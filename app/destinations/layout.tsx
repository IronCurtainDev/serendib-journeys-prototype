import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://serendib-journeys-prototype.alokadevapriya.workers.dev";

export const metadata: Metadata = {
  title: "Sri Lanka Travel Destinations | Cultural Triangle, Highlands & Coast",
  description:
    "Explore the top travel regions in Sri Lanka: Sigiriya, Kandy, Ella, Yala National Park, Galle, and Trincomalee. Plan your bespoke itinerary with verified local guides.",
  alternates: {
    canonical: "/destinations",
  },
  openGraph: {
    title: "Sri Lanka Travel Destinations | Serendib Journeys",
    description:
      "From coast to cloud forest: discover the character of each region and find journeys and local guides who know it best.",
    url: `${SITE_URL}/destinations`,
    type: "website",
  },
};

export default function DestinationsLayout({ children }: { children: React.ReactNode }) {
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
        name: "Destinations",
        item: `${SITE_URL}/destinations`,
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
