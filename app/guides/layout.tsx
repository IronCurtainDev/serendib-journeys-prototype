import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://serendib-journeys-prototype.alokadevapriya.workers.dev";

export const metadata: Metadata = {
  title: "Meet Our Licensed Sri Lanka Chauffeur Guides & Specialists",
  description:
    "Connect with verified, licensed local chauffeur-guides in Sri Lanka. English, German, and French-speaking experts with deep regional knowledge and exceptional traveller ratings.",
  alternates: {
    canonical: "/guides",
  },
  openGraph: {
    title: "Licensed Sri Lanka Chauffeur Guides & Specialists | Serendib Journeys",
    description:
      "Experienced, verified storytellers who bring Sri Lanka's landscapes, wildlife and living cultures into focus.",
    url: `${SITE_URL}/guides`,
    type: "website",
  },
};

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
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
        name: "Guides",
        item: `${SITE_URL}/guides`,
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
