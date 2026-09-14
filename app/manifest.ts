import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Serendib Journeys | Private Sri Lanka Tours",
    short_name: "Serendib Journeys",
    description: "Thoughtfully designed private journeys and trusted local guides across Sri Lanka.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8F5",
    theme_color: "#183B2B",
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
