import type { Metadata } from "next";
import Link from "next/link";
import { PAGE_SEO } from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { EnquiryCtaLink } from "@/components/enquiry-cta-link";

export const metadata: Metadata = buildMetadata(PAGE_SEO.notFound);

export default function NotFound() {
  return (
    <main className="pt-20 flex-1 bg-warm-ivory flex items-center py-section-md md:py-section-lg">
      <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin w-full">
        <div className="max-w-2xl mx-auto bg-sand-linen border border-outline-variant border-t-2 border-t-champagne-gold p-8 md:p-12 flex flex-col gap-6">
          <span className="font-label text-label-md uppercase text-antique-gold">Error 404</span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface">
            Page not found
          </h1>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            The page you requested may have moved or does not exist. Return to the studio homepage
            or reach out directly regarding your project.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center min-h-[44px] bg-matte-black text-warm-ivory px-6 py-3.5 font-label text-label-md uppercase transition-colors hover:bg-antique-gold hover:text-on-accent"
            >
              Return Home
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center min-h-[44px] border border-matte-black text-on-surface px-6 py-3.5 font-label text-label-md uppercase transition-colors hover:bg-matte-black hover:text-warm-ivory"
            >
              Contact
            </Link>
            <EnquiryCtaLink
              href="/#inquiry"
              className="inline-flex items-center justify-center min-h-[44px] bg-champagne-gold text-on-accent px-6 py-3.5 font-label text-label-md uppercase transition-colors hover:bg-antique-gold"
            >
              Start an Inquiry
            </EnquiryCtaLink>
          </div>
        </div>
      </div>
    </main>
  );
}
