import type { Metadata } from "next";
import { PAGE_SEO, TEAM_CONTENT } from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/cta-band";
import { PlaceholderBadge } from "@/components/placeholder-badge";

export const metadata: Metadata = buildMetadata(PAGE_SEO.team);

export default function TeamPage() {
  return (
    <main className="pt-20">
      <section className="bg-warm-ivory py-section-md md:py-section-lg border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7 flex flex-col gap-4">
              <div className="w-12 border-t-2 border-champagne-gold" />
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-label text-label-md uppercase text-on-surface-variant">
                  The Studio
                </span>
                <PlaceholderBadge label="Placeholder Section" />
              </div>
              <h1 className="font-display text-[clamp(1.875rem,4vw,3rem)] leading-[1.18] text-on-surface text-balance">
                Our Team
              </h1>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Architects, interior designers, and civil engineers collaborating from initial
                briefing to site handover.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-warm-ivory py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="max-w-3xl bg-sand-linen border-t-2 border-champagne-gold p-8 md:p-12 flex flex-col gap-4">
            <PlaceholderBadge label="Placeholder" />
            <h2 className="font-headline text-headline-md text-on-surface">
              {TEAM_CONTENT.comingSoonTitle}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {TEAM_CONTENT.comingSoonDescription}
            </p>
            <p className="font-label text-label-sm uppercase text-antique-gold">
              {TEAM_CONTENT.placeholderNote}
            </p>
          </div>
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
