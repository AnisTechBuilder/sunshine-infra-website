import type { Metadata } from "next";
import {
  ENQUIRY_SERVICES,
  PAGE_SEO,
  type EnquiryServiceOption,
} from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { EnquiryForm } from "@/components/enquiry-form";
import { GoogleMapEmbed } from "@/components/google-map-embed";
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
                Contact Us
              </span>
              <h1 className="font-display text-[clamp(1.875rem,4vw,3rem)] leading-[1.18] text-on-surface text-balance">
                Start a conversation with our studio
              </h1>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Reach our Sangli office directly by phone, WhatsApp, or email, or share your
                project requirements using the enquiry form below.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Office Block, Embedded Map (hidden until exact URL provided) & Enquiry Form */}
      <section
        id="enquiry"
        className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg pb-24 sm:pb-section-lg scroll-mt-24"
      >
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left: Verified Contact Card + Hidden Map Area */}
            <aside className="lg:col-span-4 flex flex-col gap-8">
              <StudioContactCard
                variant="sand"
                showOfficeHours
                showDirectionsButton={false}
              />
              <GoogleMapEmbed />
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
