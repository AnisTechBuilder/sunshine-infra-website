import type { Metadata } from "next";
import { ExternalLink, MapPin } from "lucide-react";
import {
  CONTACT_INFO,
  ENQUIRY_SERVICES,
  PAGE_SEO,
  type EnquiryServiceOption,
} from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { EnquiryForm } from "@/components/enquiry-form";
import { PlaceholderBadge } from "@/components/placeholder-badge";
import { StudioContactCard } from "@/components/studio-contact-card";

export const metadata: Metadata = buildMetadata(PAGE_SEO.contact);

interface ContactPageProps {
  searchParams: Promise<{ service?: string }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const params = await searchParams;
  const candidate = params.service as EnquiryServiceOption | undefined;
  const defaultService =
    candidate && ENQUIRY_SERVICES.includes(candidate) ? candidate : undefined;

  return (
    <main className="pt-20">
      {/* Header */}
      <section className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7 flex flex-col gap-4">
              <div className="w-12 border-t-2 border-champagne-gold" />
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                New Commissions
              </span>
              <h1 className="font-display text-[clamp(1.875rem,4vw,3rem)] leading-[1.18] text-on-surface text-balance">
                Start a conversation with our studio
              </h1>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Share your site location, scope, and timeline. Every enquiry is validated and
                recorded directly into our studio intake system.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Office Block + Map Placeholder + Enquiry Form */}
      <section
        id="enquiry"
        className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg pb-24 sm:pb-section-lg scroll-mt-24"
      >
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left: Studio Contact, WhatsApp & Map Placeholder */}
            <aside className="lg:col-span-4 flex flex-col gap-8">
              <StudioContactCard
                variant="sand"
                showOfficeHours
                showDirectionsButton
              />

              {/* Map Placeholder */}
              <div className="border border-outline-variant bg-sand-linen/60 p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm uppercase text-on-surface">
                    Studio Location Map
                  </span>
                  <PlaceholderBadge label="Map Placeholder" />
                </div>
                <div className="aspect-[4/3] w-full bg-warm-ivory border border-dashed border-outline-variant flex flex-col items-center justify-center p-5 text-center gap-3">
                  <MapPin className="w-5 h-5 text-antique-gold" aria-hidden="true" />
                  <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                    {CONTACT_INFO.mapPlaceholderNote}
                  </p>
                  <a
                    href={CONTACT_INFO.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 border border-matte-black font-label text-label-sm uppercase text-on-surface hover:bg-matte-black hover:text-warm-ivory transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    Get directions
                  </a>
                </div>
              </div>

              <div
                id="social-placeholder"
                className="border border-outline-variant bg-warm-ivory p-6 flex flex-col gap-2"
              >
                <span className="font-label text-label-sm uppercase text-antique-gold">
                  Social Channels (Placeholder)
                </span>
                <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                  Official Instagram and LinkedIn studio links will be connected once verified by
                  the owner prior to launch.
                </p>
              </div>
            </aside>

            {/* Right: Enquiry Form */}
            <div className="lg:col-span-8">
              <div className="mb-6 flex flex-col gap-2">
                <span className="font-label text-label-md uppercase text-antique-gold">
                  Project Enquiry Form
                </span>
                <h2 className="font-headline text-[clamp(1.5rem,3vw,1.75rem)] text-on-surface">
                  Tell us about your project
                </h2>
              </div>
              <EnquiryForm defaultService={defaultService} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
