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

export const metadata: Metadata = buildMetadata(PAGE_SEO.privacyPolicy);

export default function PrivacyPolicyPage() {
  return (
    <main className="pt-20 bg-warm-ivory">
      <section className="py-section-md border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-6">
          <div className="w-12 border-t-2 border-champagne-gold" />
          <span className="font-label text-label-md uppercase text-on-surface-variant">
            Legal &amp; Privacy
          </span>
          <h1 className="font-display text-display-xl-mobile md:text-display-lg text-on-surface text-balance">
            Privacy Policy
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
              <h2 className="font-headline text-headline-sm text-on-surface">1. Who We Are</h2>
              <p className="text-on-surface-variant text-pretty">
                This website is operated by <strong>{SITE_META.fullBrandTitle}</strong>, an
                architecture, interior design, and civil construction studio.
              </p>
              <div className="bg-sand-linen/70 border border-outline-variant p-5 flex flex-col gap-1 text-body-sm">
                <p>
                  <strong>Studio:</strong> {SITE_META.fullBrandTitle}
                </p>
                <p>
                  <strong>Email:</strong>{" "}
                  <a
                    href={CONTACT_INFO.emailHref}
                    className="underline decoration-champagne-gold underline-offset-4 hover:text-antique-gold"
                  >
                    {CONTACT_INFO.email}
                  </a>
                </p>
                <p>
                  <strong>Main Phone:</strong>{" "}
                  <a
                    href={CONTACT_INFO.phoneHref}
                    className="underline decoration-champagne-gold underline-offset-4 hover:text-antique-gold"
                  >
                    {CONTACT_INFO.phone}
                  </a>
                </p>
                <p>
                  <strong>WhatsApp:</strong>{" "}
                  <a
                    href={CONTACT_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-champagne-gold underline-offset-4 hover:text-antique-gold"
                  >
                    {CONTACT_INFO.whatsappDisplay}
                  </a>
                </p>
                <p>
                  <strong>Office Address:</strong> {CONTACT_INFO.addressLine1},{" "}
                  {CONTACT_INFO.addressLine2} ({CONTACT_INFO.pinCodePlaceholder})
                </p>
              </div>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                2. Personal Data We Collect
              </h2>
              <p className="text-on-surface-variant text-pretty">
                When you submit our project enquiry form, we collect the details you provide:
                your <strong>name</strong>, <strong>phone number</strong>, optional{" "}
                <strong>email address</strong>, selected <strong>service discipline</strong>, and{" "}
                <strong>project details</strong>. For security and spam prevention, our server also
                processes technical request metadata such as your <strong>IP address</strong> for
                short-term rate limiting.
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                3. Why We Collect It
              </h2>
              <ul className="list-disc pl-5 flex flex-col gap-2 text-on-surface-variant">
                <li>To review and respond to your enquiry and prepare architectural or construction quotations.</li>
                <li>To prevent automated spam, abuse, and excessive form submissions.</li>
                <li>To maintain accurate studio enquiry and business correspondence records.</li>
              </ul>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                4. Who Receives Your Data
              </h2>
              <p className="text-on-surface-variant text-pretty">
                We do not sell personal data. Enquiry information is accessed only by authorized
                studio staff and processed using the following infrastructure providers:
              </p>
              <ul className="list-disc pl-5 flex flex-col gap-2 text-on-surface-variant">
                <li>
                  <strong>Supabase</strong> — database storage and secure backend access control.
                </li>
                <li>
                  <strong>Resend</strong> — transactional email notifications to our studio inbox
                  (when enabled).
                </li>
                <li>
                  <strong>Meta WhatsApp Business Platform</strong> — WhatsApp alert notifications to
                  our studio team (when enabled) or when you message us directly on WhatsApp.
                </li>
              </ul>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                5. How Long We Keep Your Data
              </h2>
              <p className="text-on-surface-variant text-pretty">
                Enquiry records are retained for {LEGAL_CONTENT.retentionPeriodPlaceholder}. Once no
                longer needed for consultation, project delivery, or legal recordkeeping, records
                will be deleted or anonymized according to studio policy.
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                6. Security Measures
              </h2>
              <p className="text-on-surface-variant text-pretty">
                Data transmitted between your browser and our server is protected using HTTPS
                encryption in transit. Database tables use Row Level Security (RLS), server-only
                service credentials, and role-based access controls so unauthorized visitors cannot
                read stored enquiries.
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                7. Your Privacy Rights
              </h2>
              <p className="text-on-surface-variant text-pretty">
                Subject to applicable law, you may request access to, correction of, or deletion of
                your personal data, or withdraw consent to further contact at any time by emailing{" "}
                <a
                  href={CONTACT_INFO.emailHref}
                  className="underline decoration-champagne-gold underline-offset-4 text-on-surface hover:text-antique-gold"
                >
                  {CONTACT_INFO.email}
                </a>
                .
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">8. Cookies</h2>
              <p className="text-on-surface-variant text-pretty">
                This public website does not set advertising or analytics cookies. For details on
                strictly necessary technical behaviour, please review our{" "}
                <Link
                  href="/cookies"
                  className="underline decoration-champagne-gold underline-offset-4 text-on-surface hover:text-antique-gold"
                >
                  Cookie Notice
                </Link>
                .
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                9. Children&apos;s Data
              </h2>
              <p className="text-on-surface-variant text-pretty">
                Our services and website are intended for adults and business representatives. We do
                not knowingly collect personal data from individuals under 18 years of age.
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                10. Changes to This Policy
              </h2>
              <p className="text-on-surface-variant text-pretty">
                We may update this Privacy Policy as studio operations or legal requirements evolve.
                Any updates will be posted on this page with an updated revision date.
              </p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
