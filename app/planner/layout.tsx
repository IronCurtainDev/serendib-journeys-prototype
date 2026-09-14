import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://serendib-journeys-prototype.alokadevapriya.workers.dev";

export const metadata: Metadata = {
  title: "Custom Sri Lanka Tour Planner | Tailor-Made Itineraries",
  description:
    "Design your bespoke Sri Lanka holiday in minutes. Select your trip length, travel style, highlights, and group size to build a personalized private journey.",
  alternates: {
    canonical: "/planner",
  },
  openGraph: {
    title: "Custom Sri Lanka Tour Planner | Serendib Journeys",
    description:
      "Design a custom Sri Lanka trip tailored to your pace, preferences, and group. Handcrafted private itineraries with verified local guides.",
    url: `${SITE_URL}/planner`,
    type: "website",
  },
};

export default function PlannerLayout({ children }: { children: React.ReactNode }) {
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
        name: "Trip Planner",
        item: `${SITE_URL}/planner`,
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
