import { PAGE_SEO, SITE_META, STUDIO_CONTACT } from "@content/site-content";
import { getSiteBaseUrl } from "@/lib/site-url";

export function StructuredData() {
  const baseUrl = getSiteBaseUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["ArchitecturalStructure", "LocalBusiness", "GeneralContractor"],
    name: SITE_META.fullBrandTitle,
    description: PAGE_SEO.home.description,
    url: baseUrl,
    logo: `${baseUrl}/brand/sunshine-infra-logo.png`,
    image: `${baseUrl}${PAGE_SEO.ogImagePlaceholder}`,
    telephone: STUDIO_CONTACT.phone,
    email: STUDIO_CONTACT.email,
    sameAs: [STUDIO_CONTACT.whatsappUrl],
    address: {
      "@type": "PostalAddress",
      streetAddress: STUDIO_CONTACT.fullAddressSingleLine,
      addressLocality: STUDIO_CONTACT.addressLocality,
      addressRegion: STUDIO_CONTACT.addressRegion,
      addressCountry: STUDIO_CONTACT.addressCountry,
    },
    areaServed: "IN",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
