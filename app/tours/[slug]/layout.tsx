import type { Metadata } from "next";
import { tours } from "@/lib/data";
import { JsonLd } from "@/components/json-ld";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://serendib-journeys-prototype.alokadevapriya.workers.dev";

type Props = {
  params: Promise<{ slug: string }> | { slug: string };
  children: React.ReactNode;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> | { slug: string } }): Promise<Metadata> {
  const resolvedParams = typeof (params as any)?.then === "function" ? await params : params;
  const slug = resolvedParams?.slug;
  const tour = tours.find((t) => t.slug === slug) ?? tours[0];

  const title = `${tour.title} (${tour.duration} Days Private Sri Lanka Tour)`;
  const description = `${tour.blurb} Private tour covering ${tour.destination}, starting from $${tour.price}/person with private vehicle and dedicated chauffeur-guide.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/tours/${tour.slug}`,
    },
    openGraph: {
      title: `${tour.title} | Serendib Journeys`,
      description,
      url: `${SITE_URL}/tours/${tour.slug}`,
      type: "article",
      images: [
        {
          url: tour.image,
          width: 1200,
          height: 800,
          alt: `${tour.title} - Sri Lanka private journey`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${tour.title} | Serendib Journeys`,
      description,
      images: [tour.image],
    },
  };
}

export default async function TourDetailLayout({ params, children }: Props) {
  const resolvedParams = typeof (params as any)?.then === "function" ? await params : params;
  const slug = resolvedParams?.slug;
  const tour = tours.find((t) => t.slug === slug) ?? tours[0];

  const tourSchema = {
    "@context": "https://schema.org",
    "@type": ["TouristTrip", "Product"],
    name: tour.title,
    description: tour.blurb,
    image: tour.image,
    touristType: ["Cultural", "Adventure", "Wildlife", "Leisure"],
    offers: {
      "@type": "Offer",
      price: tour.price,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/tours/${tour.slug}`,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: tour.rating,
      reviewCount: tour.reviews,
      bestRating: "5",
      worstRating: "1",
    },
    provider: {
      "@type": "TravelAgency",
      name: "Serendib Journeys",
      url: SITE_URL,
    },
  };

  const breadcrumbSchema = {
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
      {
        "@type": "ListItem",
        position: 3,
        name: tour.title,
        item: `${SITE_URL}/tours/${tour.slug}`,
      },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Is this tour flexible and customizable?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, all Serendib Journeys tours are 100% private and can be customized to your preferred pace, travel dates, and accommodation preferences.",
        },
      },
      {
        "@type": "Question",
        name: "What is included in the journey price?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "This journey includes a private air-conditioned vehicle, licensed English-speaking chauffeur-guide, handpicked accommodation, daily breakfast, and airport pickup and departure transfers.",
        },
      },
      {
        "@type": "Question",
        name: "How do I secure this tour booking?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "You can enquire for free through our website. Our trip experts will check guide and boutique stay availability, refine the itinerary to your taste, and confirm without any upfront payment required.",
        },
      },
    ],
  };

  return (
    <>
      <JsonLd schema={[tourSchema, breadcrumbSchema, faqSchema]} />
      {children}
    </>
  );
}
