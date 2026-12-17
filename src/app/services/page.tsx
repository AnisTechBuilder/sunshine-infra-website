import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EXPERTISE_DISCIPLINES, HOME_CONTENT, PAGE_SEO } from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/cta-band";
import { PlaceholderBadge } from "@/components/placeholder-badge";

export const metadata: Metadata = buildMetadata(PAGE_SEO.services);

export default function ServicesPage() {
  return (
    <main className="pt-20">
      <section className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7 flex flex-col gap-4">
              <div className="w-12 border-t-2 border-champagne-gold" />
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                Practice Disciplines
              </span>
              <h1 className="font-display text-[clamp(1.875rem,4vw,3rem)] leading-[1.18] text-on-surface text-balance">
                Integrated architecture, interiors, and civil delivery.
              </h1>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                {HOME_CONTENT.expertiseSection.description}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-sand-linen py-section-sm sm:py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-10 md:gap-12">
          {EXPERTISE_DISCIPLINES.map((discipline, index) => (
            <article
              key={discipline.slug}
              className="bg-warm-ivory border border-outline-variant grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              <div
                className={`relative aspect-[4/3] lg:aspect-auto lg:min-h-[380px] lg:col-span-5 bg-surface-container overflow-hidden ${
                  index % 2 === 1 ? "lg:order-2" : ""
                }`}
              >
                <Image
                  src={discipline.image}
                  alt={discipline.imageAlt}
                  width={1200}
                  height={900}
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="w-full h-full object-cover"
                />
                {discipline.isPlaceholder && (
                  <div className="absolute top-3 left-3">
                    <PlaceholderBadge label="Placeholder Visual" tone="dark" />
                  </div>
                )}
              </div>

              <div
                className={`lg:col-span-7 p-6 sm:p-8 md:p-12 flex flex-col justify-between gap-8 ${
                  index % 2 === 1 ? "lg:order-1" : ""
                }`}
              >
                <div className="flex flex-col gap-4">
                  <span className="font-label text-label-md uppercase text-antique-gold tabular-nums">
                    {discipline.number} · {discipline.title}
                  </span>
                  <h2 className="font-headline text-[clamp(1.5rem,3vw,1.75rem)] text-on-surface">
                    {discipline.heroTitle}
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {discipline.heroSummary}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-outline-variant pt-6">
                  {discipline.deliverables.map((item) => (
                    <p key={item} className="font-body text-body-sm text-on-surface">
                      · {item}
                    </p>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <Link
                    href={`/services/${discipline.slug}`}
                    className="group inline-flex items-center gap-2 min-h-[44px] border-b border-champagne-gold pb-1 font-label text-label-lg uppercase text-on-surface hover:text-antique-gold"
                  >
                    Explore {discipline.title}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href={`/contact?service=${encodeURIComponent(discipline.title)}#enquiry`}
                    className="inline-flex items-center min-h-[44px] font-label text-label-md uppercase text-on-surface-variant hover:text-on-surface"
                  >
                    Enquire Now
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
