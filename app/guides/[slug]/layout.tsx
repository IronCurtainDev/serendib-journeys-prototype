import type { Metadata } from "next";
import { guides } from "@/lib/data";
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
  const guide = guides.find((g) => g.slug === slug) ?? guides[0];

  const title = `${guide.name} - Licensed Sri Lanka Chauffeur Guide`;
  const description = `${guide.name} is a licensed ${guide.role} based in ${guide.base}, Sri Lanka with ${guide.years} years of experience and ${guide.rating}★ rating from ${guide.reviews} travellers.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/guides/${guide.slug}`,
    },
    openGraph: {
      title: `${guide.name} - Licensed Tour Guide | Serendib Journeys`,
      description,
      url: `${SITE_URL}/guides/${guide.slug}`,
      type: "profile",
      images: guide.image
        ? [
            {
              url: guide.image,
              width: 800,
              height: 800,
              alt: `${guide.name} - Sri Lanka Tour Guide`,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${guide.name} | Serendib Journeys`,
      description,
      images: guide.image ? [guide.image] : undefined,
    },
  };
}

export default async function GuideDetailLayout({ params, children }: Props) {
  const resolvedParams = typeof (params as any)?.then === "function" ? await params : params;
  const slug = resolvedParams?.slug;
  const guide = guides.find((g) => g.slug === slug) ?? guides[0];

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: guide.name,
    jobTitle: guide.role,
    description: guide.bio,
    image: guide.image,
    knowsLanguage: guide.languages,
    workLocation: {
      "@type": "Place",
      name: `${guide.base}, Sri Lanka`,
    },
    worksFor: {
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
        name: "Guides",
        item: `${SITE_URL}/guides`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: guide.name,
        item: `${SITE_URL}/guides/${guide.slug}`,
      },
    ],
  };

  return (
    <>
      <JsonLd schema={[personSchema, breadcrumbSchema]} />
      {children}
    </>
  );
}
