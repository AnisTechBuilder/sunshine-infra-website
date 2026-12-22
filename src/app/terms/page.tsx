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

export const metadata: Metadata = buildMetadata(PAGE_SEO.terms);

export default function TermsOfUsePage() {
  return (
    <main className="pt-20 bg-warm-ivory">
      <section className="py-section-md border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-6">
          <div className="w-12 border-t-2 border-champagne-gold" />
          <span className="font-label text-label-md uppercase text-on-surface-variant">
            Legal &amp; Terms
          </span>
          <h1 className="font-display text-display-xl-mobile md:text-display-lg text-on-surface text-balance">
            Terms of Use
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
          <div className="max-w-3xl flex flex-col gap-10 font-body text-body-md text-on-surface">
            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                1. Use of the Website
              </h2>
              <p className="text-on-surface-variant text-pretty">
                By accessing this website operated by <strong>{SITE_META.fullBrandTitle}</strong>,
                you agree to use it solely for lawful informational and enquiry purposes. You must
                not attempt to disrupt website availability, bypass rate limits, or submit automated
                spam through our forms.
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                2. Intellectual Property
              </h2>
              <p className="text-on-surface-variant text-pretty">
                All architectural concepts, drawings, photographs, brand marks, and editorial copy
                published on this website belong to {SITE_META.fullBrandTitle} or are displayed with
                permission. No material may be copied, redistributed, or used commercially without
                prior written consent.
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                3. No Offer or Contract
              </h2>
              <p className="text-on-surface-variant text-pretty">
                Information presented on this website—including service descriptions and portfolio
                entries—is provided for general studio overview only and does not constitute a
                binding architectural, engineering, or construction offer or contract. Formal
                engagements require a separate signed agreement.
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                4. Accuracy of Information
              </h2>
              <p className="text-on-surface-variant text-pretty">
                While we strive to keep studio information current, architectural renders, sample
                project descriptions, and images marked as placeholders are illustrative only and
                may be updated or replaced without notice.
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                5. Third-Party Links
              </h2>
              <p className="text-on-surface-variant text-pretty">
                This website may include links to external services such as external maps or future
                verified social profiles. We are not responsible for the content, availability, or
                privacy practices of third-party websites.
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                6. Limitation of Liability
              </h2>
              <p className="text-on-surface-variant text-pretty">
                To the extent permitted by law, {SITE_META.fullBrandTitle} is not liable for
                indirect or consequential losses arising from temporary unavailability or reliance
                on general informational material on this website.
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                7. Governing Law
              </h2>
              <p className="text-on-surface-variant text-pretty">
                These Terms of Use are governed by the laws of{" "}
                <strong>{LEGAL_CONTENT.governingLawPlaceholder}</strong> (placeholder pending owner
                confirmation and legal adviser review).
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                8. Contact Details
              </h2>
              <p className="text-on-surface-variant text-pretty">
                For questions regarding these Terms, please write to{" "}
                <a
                  href={CONTACT_INFO.emailHref}
                  className="underline decoration-champagne-gold underline-offset-4 text-on-surface hover:text-antique-gold"
                >
                  {CONTACT_INFO.email}
                </a>{" "}
                or visit our{" "}
                <Link
                  href="/contact#enquiry"
                  className="underline decoration-champagne-gold underline-offset-4 text-on-surface hover:text-antique-gold"
                >
                  Contact page
                </Link>
                .
              </p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
