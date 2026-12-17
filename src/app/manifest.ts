import type { MetadataRoute } from "next";
import { SITE_META } from "@content/site-content";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_META.fullBrandTitle,
    short_name: SITE_META.brandName,
    description: SITE_META.tagline,
    start_url: "/",
    display: "standalone",
    background_color: "#F4F0E8",
    theme_color: "#F4F0E8",
    icons: [
      {
        src: "/brand/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/brand/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
