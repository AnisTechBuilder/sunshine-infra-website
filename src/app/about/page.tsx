import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ABOUT_CONTENT, HOME_CONTENT, PAGE_SEO } from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/cta-band";
import { WhyChooseUsSection } from "@/components/why-choose-us";

export const metadata: Metadata = buildMetadata(PAGE_SEO.about);

export default function AboutPage() {
  return (
    <main className="pt-20">
      {/* Studio Hero Statement */}
      <section className="bg-warm-ivory py-section-md md:py-section-lg border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-3 flex flex-col gap-4">
              <div className="w-12 border-t-2 border-champagne-gold" />
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                {ABOUT_CONTENT.eyebrow}
              </span>
            </div>

            <div className="md:col-span-8 md:col-start-5 flex flex-col gap-6">
              <h1 className="font-display text-[clamp(1.875rem,4vw,3rem)] leading-[1.18] text-on-surface text-balance">
                {ABOUT_CONTENT.headline}
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
                {ABOUT_CONTENT.intro}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Company Profile, Focus & Approach */}
      <section className="bg-sand-linen py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-6 flex flex-col gap-6">
              <span className="font-label text-label-md uppercase text-on-surface">
                Company Profile
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                {ABOUT_CONTENT.storyTitle}
              </h2>
              {ABOUT_CONTENT.storyParagraphs.map((paragraph, idx) => (
                <p key={idx} className="font-body text-body-md text-on-surface text-pretty">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="lg:col-span-5 lg:col-start-8 flex flex-col gap-6">
              <div className="bg-warm-ivory border-t-2 border-champagne-gold p-8 flex flex-col gap-3">
                <span className="font-label text-label-md uppercase text-antique-gold">
                  {ABOUT_CONTENT.vision.title}
                </span>
                <p className="font-body text-body-md text-on-surface text-pretty">
                  {ABOUT_CONTENT.vision.body}
                </p>
              </div>
              <div className="bg-warm-ivory border-t-2 border-champagne-gold p-8 flex flex-col gap-3">
                <span className="font-label text-label-md uppercase text-antique-gold">
                  {ABOUT_CONTENT.mission.title}
                </span>
                <p className="font-body text-body-md text-on-surface text-pretty">
                  {ABOUT_CONTENT.mission.body}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Principles & Team Link */}
      <section className="bg-warm-ivory py-section-md md:py-section-lg border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-outline-variant pb-6">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                Principles
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                How we work
              </h2>
            </div>
            <Link
              href="/team"
              className="group inline-flex self-start sm:self-auto items-center gap-2 min-h-[44px] border-b border-champagne-gold pb-1 font-label text-label-lg uppercase text-on-surface hover:text-on-surface-variant"
            >
              Our Team
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {ABOUT_CONTENT.values.map((value) => (
              <div
                key={value.number}
                className="flex flex-col gap-4 border-t border-champagne-gold pt-6"
              >
                <span className="font-label text-label-md uppercase text-antique-gold tabular-nums">
                  {value.number}
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">{value.title}</h3>
                <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <WhyChooseUsSection background="linen" />

      {/* Process Summary */}
      <section className="bg-warm-ivory py-section-md">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-10">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md uppercase text-on-surface">
              {HOME_CONTENT.processSection.eyebrow}
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              {HOME_CONTENT.processSection.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOME_CONTENT.processSection.stages.map((stage) => (
              <div key={stage.number} className="flex flex-col gap-3 bg-sand-linen/70 p-6">
                <span className="font-label text-label-md uppercase text-antique-gold tabular-nums">
                  {stage.number}
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">{stage.title}</h3>
                <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                  {stage.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
