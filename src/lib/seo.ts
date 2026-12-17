import type { Metadata } from "next";
import { PAGE_SEO, SITE_META } from "@content/site-content";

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
          url: PAGE_SEO.ogImagePlaceholder,
          alt: PAGE_SEO.ogImageAlt,
        },
      ],
    },
  };
}
