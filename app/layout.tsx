import type { Metadata, Viewport } from "next";
import { Outfit, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { SiteFooter, SiteHeader, WhatsAppButton } from "@/components/site-shell";
import { WebMcpTools } from "@/components/webmcp-tools";
import { JsonLd } from "@/components/json-ld";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://serendib-journeys-prototype.alokadevapriya.workers.dev";

export const viewport: Viewport = {
  themeColor: "#183B2B",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Serendib Journeys | Private Sri Lanka Tours & Tailor-Made Holidays",
    template: "%s | Serendib Journeys",
  },
  description:
    "Discover Sri Lanka through local eyes. Private tailor-made tours, licensed chauffeur-guides, handpicked boutique stays, and wildlife safaris across Sigiriya, Kandy, Ella, and Yala.",
  keywords: [
    "Sri Lanka tours",
    "private Sri Lanka tour",
    "Sri Lanka chauffeur guide",
    "custom Sri Lanka itinerary",
    "luxury travel Sri Lanka",
    "Sigiriya tours",
    "Ella train journey",
    "Yala leopard safari",
    "Sri Lanka holiday packages",
    "Serendib Journeys",
  ],
  authors: [{ name: "Serendib Journeys", url: SITE_URL }],
  creator: "Serendib Journeys",
  publisher: "Serendib Journeys",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Serendib Journeys",
    title: "Serendib Journeys | Private Sri Lanka Tours & Tailor-Made Holidays",
    description:
      "Discover Sri Lanka through local eyes. Private tailor-made tours, licensed chauffeur-guides, handpicked boutique stays, and authentic island experiences.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Serendib Journeys - Private Sri Lanka Tours & Holidays",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Serendib Journeys | Private Sri Lanka Tours",
    description: "Thoughtfully designed private journeys and trusted local guides across Sri Lanka.",
    images: ["/og-image.jpg"],
    creator: "@serendibjourneys",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

const travelAgencySchema = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  "@id": `${SITE_URL}/#agency`,
  name: "Serendib Journeys",
  alternateName: "Serendib Private Tours Sri Lanka",
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.svg`,
  image: `${SITE_URL}/og-image.jpg`,
  description: "Private, thoughtfully paced tours with trusted local guides across Sri Lanka.",
  telephone: "+94 11 555 0184",
  email: "hello@serendibjourneys.lk",
  priceRange: "$$$",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Colombo",
    addressCountry: "LK",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: "6.9271",
    longitude: "79.8612",
  },
  areaServed: {
    "@type": "Country",
    name: "Sri Lanka",
  },
  sameAs: [
    "https://facebook.com/serendibjourneys",
    "https://instagram.com/serendibjourneys",
  ],
};

const webSiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: "Serendib Journeys",
  description: "Private Sri Lanka Tours & Tailor-Made Itineraries",
  publisher: {
    "@id": `${SITE_URL}/#agency`,
  },
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/tours?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${sourceSans.variable}`}>
      <head>
        <JsonLd schema={[travelAgencySchema, webSiteSchema]} />
      </head>
      <body className="antialiased font-body text-ink bg-cream">
        <WebMcpTools />
        <SiteHeader />
        {children}
        <SiteFooter />
        <WhatsAppButton />
      </body>
    </html>
  );
}

