import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://serendib-journeys-prototype.alokadevapriya.workers.dev";

export const metadata: Metadata = {
  title: "Book Your Sri Lanka Journey | Free Trip Consultation",
  description:
    "Send an enquiry for your private Sri Lanka tour. Free customized itinerary planning, chauffeur-guide assignment, with no upfront payment required.",
  alternates: {
    canonical: "/booking",
  },
  openGraph: {
    title: "Book Your Sri Lanka Journey | Serendib Journeys",
    description:
      "Free enquiry and consultation with our local trip planning specialists. Tailor-made private tours across Sri Lanka.",
    url: `${SITE_URL}/booking`,
    type: "website",
  },
};

export default function BookingLayout({ children }: { children: React.ReactNode }) {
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
        name: "Booking",
        item: `${SITE_URL}/booking`,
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
