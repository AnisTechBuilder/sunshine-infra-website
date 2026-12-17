import type { Metadata } from "next";
import Link from "next/link";
import {
  CONTACT_INFO,
  LEGAL_CONTENT,
  PAGE_SEO,
  SITE_META,
} from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { LegalDraftBanner } from "@/components/legal-draft-banner";

export const metadata: Metadata = buildMetadata(PAGE_SEO.accessibility);

export default function AccessibilityPage() {
  return (
    <main className="pt-20 bg-warm-ivory">
      <section className="py-section-md border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-6">
          <div className="w-12 border-t-2 border-champagne-gold" />
          <span className="font-label text-label-md uppercase text-on-surface-variant">
            Studio Commitment
          </span>
          <h1 className="font-display text-display-xl-mobile md:text-display-lg text-on-surface text-balance">
            Accessibility Statement
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            Last updated: {LEGAL_CONTENT.lastUpdatedPlaceholder}
          </p>
          <div className="max-w-3xl">
            <LegalDraftBanner />
          </div>
        </div>
      </section>

      <section className="py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="max-w-3xl flex flex-col gap-8 font-body text-body-md text-on-surface">
            <p className="text-on-surface-variant text-pretty">
              {SITE_META.fullBrandTitle} is committed to making our website accessible and usable
              across desktop, tablet, and mobile devices, including with keyboard navigation and
              screen readers.
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-2 text-on-surface-variant">
              <li>Semantic landmark regions, clear heading hierarchy, and descriptive link labels.</li>
              <li>Visible focus indicators and explicit form field labels with inline validation messages.</li>
              <li>Responsive layouts designed to adapt cleanly from 390px mobile to desktop viewports.</li>
            </ul>
            <div className="bg-sand-linen border-t-2 border-champagne-gold p-6 flex flex-col gap-2">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Report an Accessibility Issue
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                If you encounter any difficulty accessing information or submitting an enquiry, please
                email{" "}
                <a
                  href={CONTACT_INFO.emailHref}
                  className="underline decoration-champagne-gold underline-offset-4 text-on-surface hover:text-antique-gold"
                >
                  {CONTACT_INFO.email}
                </a>{" "}
                or reach us via our{" "}
                <Link
                  href="/contact#enquiry"
                  className="underline decoration-champagne-gold underline-offset-4 text-on-surface hover:text-antique-gold"
                >
                  Contact page
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
