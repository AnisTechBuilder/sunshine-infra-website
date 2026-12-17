import type { Metadata } from "next";
import { PAGE_SEO, SITE_META } from "@content/site-content";
import { getSiteBaseUrl } from "@/lib/site-url";

export function buildMetadata({
  title,
  description,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  absoluteTitle?: boolean;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_META.brandName}`;
  const absoluteOgImage = `${getSiteBaseUrl()}${PAGE_SEO.ogImagePlaceholder}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    openGraph: {
      title: fullTitle,
      description,
      type: "website",
      siteName: SITE_META.fullBrandTitle,
      images: [
        {
          url: absoluteOgImage,
          width: 1200,
          height: 630,
          alt: PAGE_SEO.ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [
        {
          url: absoluteOgImage,
          alt: PAGE_SEO.ogImageAlt,
        },
      ],
    },
  };
}
