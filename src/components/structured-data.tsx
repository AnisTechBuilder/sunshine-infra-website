import { CONTACT_INFO, PAGE_SEO, SITE_META } from "@content/site-content";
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
    telephone: CONTACT_INFO.phone,
    email: CONTACT_INFO.email,
    sameAs: [CONTACT_INFO.whatsappUrl],
    address: {
      "@type": "PostalAddress",
      streetAddress: CONTACT_INFO.fullAddressSingleLine,
      addressLocality: CONTACT_INFO.addressLocality,
      addressRegion: CONTACT_INFO.addressRegion,
      addressCountry: CONTACT_INFO.addressCountry,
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
