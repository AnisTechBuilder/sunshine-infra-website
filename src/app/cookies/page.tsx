import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_INFO, LEGAL_CONTENT, PAGE_SEO } from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { LegalDraftBanner } from "@/components/legal-draft-banner";

export const metadata: Metadata = buildMetadata(PAGE_SEO.cookies);

export default function CookieNoticePage() {
  return (
    <main className="pt-20 bg-warm-ivory">
      <section className="py-section-md border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-6">
          <div className="w-12 border-t-2 border-champagne-gold" />
          <span className="font-label text-label-md uppercase text-on-surface-variant">
            Legal &amp; Cookies
          </span>
          <h1 className="font-display text-display-xl-mobile md:text-display-lg text-on-surface text-balance">
            Cookie Notice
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
                1. Strictly Necessary Use Only
              </h2>
              <p className="text-on-surface-variant text-pretty">
                Only strictly necessary technical behaviour is used to deliver this website and
                protect enquiry submissions. Because no analytics, advertising, or preference
                tracking cookies are set on the public website, <strong>no cookie banner is shown</strong>.
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                2. Cookies Set by This Website
              </h2>
              <div className="overflow-x-auto border border-outline-variant bg-sand-linen/50">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant bg-sand-linen">
                      <th className="p-4 font-label text-label-sm uppercase text-on-surface">
                        Cookie / Storage
                      </th>
                      <th className="p-4 font-label text-label-sm uppercase text-on-surface">
                        Category
                      </th>
                      <th className="p-4 font-label text-label-sm uppercase text-on-surface">
                        Purpose
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-outline-variant/60">
                      <td className="p-4 font-body text-body-sm text-on-surface">
                        Application cookies (None set by Phase 1 public pages)
                      </td>
                      <td className="p-4 font-body text-body-sm text-on-surface-variant">
                        Strictly Necessary
                      </td>
                      <td className="p-4 font-body text-body-sm text-on-surface-variant">
                        The public pages do not write browser cookies. Enquiry submission uses a
                        direct HTTPS POST request with server-side validation.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-4 font-body text-body-sm text-on-surface">
                        Hosting / edge security cookies (if applicable in deployment)
                      </td>
                      <td className="p-4 font-label text-label-sm uppercase text-on-surface-variant">
                        Strictly Necessary
                      </td>
                      <td className="p-4 font-body text-body-sm text-on-surface-variant">
                        Transient routing or DDoS protection headers managed strictly by the hosting
                        infrastructure.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">
                3. Future Analytics Policy
              </h2>
              <p className="text-on-surface-variant text-pretty">
                If optional analytics or non-essential cookies are introduced in a future update, we
                will display a clear consent banner before loading any analytics scripts, and
                analytics will remain disabled unless and until the visitor accepts.
              </p>
            </article>

            <article className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-on-surface">4. Questions</h2>
              <p className="text-on-surface-variant text-pretty">
                Contact{" "}
                <a
                  href={CONTACT_INFO.emailHref}
                  className="underline decoration-champagne-gold underline-offset-4 text-on-surface hover:text-antique-gold"
                >
                  {CONTACT_INFO.email}
                </a>{" "}
                or review our{" "}
                <Link
                  href="/privacy-policy"
                  className="underline decoration-champagne-gold underline-offset-4 text-on-surface hover:text-antique-gold"
                >
                  Privacy Policy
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
