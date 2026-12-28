import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HOME_CONTENT, SERVICES } from "@content/site-content";
import { getProjectsFromSheet } from "@/lib/projects-sheet";
import { AchievementCounters } from "@/components/achievement-counters";
import { EnquiryCtaLink } from "@/components/enquiry-cta-link";
import { EnquiryForm } from "@/components/enquiry-form";
import { GoogleMapEmbed } from "@/components/google-map-embed";
import { HeroWalkthroughVideo } from "@/components/hero-walkthrough-video";
import { ProjectsGallery } from "@/components/projects-gallery";
import { StudioContactCard } from "@/components/studio-contact-card";
import { WhyChooseUsSection } from "@/components/why-choose-us";

export const revalidate = 600;

export default async function HomePage() {
  const { status: sheetStatus, projects } = await getProjectsFromSheet();
  return (
    <main>
      {/* 1. HERO: Full-bleed sharp walkthrough video */}
      <section
        id="hero"
        className="relative min-h-[620px] sm:min-h-[720px] md:min-h-[820px] flex items-end bg-matte-black overflow-hidden"
      >
        <HeroWalkthroughVideo />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin pt-36 pb-10 sm:pb-14 md:pb-16 flex justify-center md:justify-start">
          <div className="w-full max-w-2xl bg-gradient-to-t from-matte-black/85 via-matte-black/70 to-matte-black/35 px-6 py-7 sm:px-8 sm:py-9 flex flex-col items-center text-center md:items-start md:text-left gap-4 sm:gap-5">
            <span className="font-label text-label-md uppercase text-champagne-gold drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
              {HOME_CONTENT.hero.eyebrow}
            </span>
            <h1
              data-component-id="typography-display"
              data-component-type="typography"
              data-component-variant="display"
              className="font-display text-[clamp(2rem,5.2vw,4rem)] leading-[1.12] tracking-[-0.015em] text-warm-ivory text-balance drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
            >
              {HOME_CONTENT.hero.headline}
            </h1>
            <p className="font-body text-[clamp(1rem,1.6vw,1.125rem)] leading-[1.6] text-warm-ivory max-w-xl text-pretty drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
              {HOME_CONTENT.hero.subheadline}
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
              <Link
                href={HOME_CONTENT.hero.primaryCta.href}
                data-component-id="button-primary"
                data-component-type="button"
                data-component-variant="primary"
                className="shrink-0 inline-flex items-center justify-center min-h-[48px] bg-champagne-gold text-on-accent px-7 sm:px-8 py-3.5 rounded-none uppercase transition-colors duration-state-change ease-state-change hover:bg-antique-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-ivory"
              >
                <span className="font-label text-label-lg uppercase">
                  {HOME_CONTENT.hero.primaryCta.label}
                </span>
              </Link>
              <EnquiryCtaLink
                href={HOME_CONTENT.hero.secondaryCta.href}
                data-component-id="button-secondary-dark"
                data-component-type="button"
                data-component-variant="secondary"
                className="shrink-0 inline-flex items-center justify-center min-h-[48px] border border-warm-ivory text-warm-ivory bg-matte-black/50 px-7 sm:px-8 py-3.5 rounded-none uppercase transition-colors duration-state-change ease-state-change hover:bg-warm-ivory hover:text-matte-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
              >
                <span className="font-label text-label-lg uppercase">
                  {HOME_CONTENT.hero.secondaryCta.label}
                </span>
              </EnquiryCtaLink>
            </div>
          </div>
        </div>
      </section>

      {/* 2. COUNTERS: Built and kept hidden until customer confirms verified figures */}
      <AchievementCounters />

      {/* 3. ABOUT US */}
      <section id="about" className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-3 flex flex-col gap-4">
              <div
                data-component-id="divider-gold-accent"
                data-component-type="divider"
                data-component-variant="gold-accent"
                className="w-12 border-t-2 border-champagne-gold"
                role="separator"
              />
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                {HOME_CONTENT.studioIntro.eyebrow}
              </span>
            </div>

            <div className="md:col-span-8 md:col-start-5 flex flex-col gap-6 sm:gap-8">
              <h2 className="font-display text-[clamp(1.625rem,3.6vw,3rem)] leading-[1.2] text-on-surface text-balance">
                {HOME_CONTENT.studioIntro.headline}
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
                {HOME_CONTENT.studioIntro.body}
              </p>
              <div>
                <Link
                  href={HOME_CONTENT.studioIntro.ctaHref}
                  data-component-id="button-with-icon"
                  data-component-type="button"
                  data-component-variant="with-icon"
                  className="group inline-flex items-center gap-3 min-h-[44px] text-on-surface border-b border-champagne-gold pb-1 transition-colors duration-state-change ease-state-change hover:text-on-surface-variant focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-antique-gold"
                >
                  <span className="font-label text-label-lg uppercase">
                    {HOME_CONTENT.studioIntro.ctaLabel}
                  </span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-state-change group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SERVICES: All 8 service cards with image, title, description, Learn More */}
      <section id="services" className="bg-sand-linen py-section-sm sm:py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-12 md:gap-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-end">
            <div className="md:col-span-6 flex flex-col gap-3">
              <span className="font-label text-label-md uppercase text-on-surface">
                {HOME_CONTENT.expertiseSection.eyebrow}
              </span>
              <h2 className="font-headline text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.25] text-on-surface text-balance">
                {HOME_CONTENT.expertiseSection.title}
              </h2>
            </div>
            <div className="md:col-span-5 md:col-start-8 flex flex-col gap-4">
              <p className="font-body text-body-md text-on-surface text-pretty">
                {HOME_CONTENT.expertiseSection.description}
              </p>
              <div>
                <Link
                  href={HOME_CONTENT.expertiseSection.ctaHref}
                  className="group inline-flex items-center gap-2 min-h-[44px] border-b border-champagne-gold pb-1 font-label text-label-md uppercase text-on-surface hover:text-antique-gold"
                >
                  {HOME_CONTENT.expertiseSection.ctaLabel}
                  <ArrowRight
                    className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 items-stretch">
            {SERVICES.map((service) => (
              <article
                key={service.slug}
                className="group h-full flex flex-col bg-warm-ivory border border-outline-variant border-t-2 border-t-champagne-gold"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-container border-b border-outline-variant">
                  <Image
                    src={service.image}
                    alt={service.imageAlt}
                    width={800}
                    height={600}
                    loading="lazy"
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                    className="w-full h-full object-cover transition-transform duration-hover-reveal ease-hover-reveal group-hover:scale-105"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="flex flex-col gap-3">
                    <span className="font-label text-label-sm uppercase text-antique-gold tabular-nums">
                      {service.number}
                    </span>
                    <h3 className="font-headline text-headline-sm text-on-surface">
                      {service.title}
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                      {service.shortDescription}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-outline-variant/60">
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex items-center gap-2 min-h-[44px] font-label text-label-sm uppercase text-on-surface group-hover:text-antique-gold transition-colors duration-state-change"
                    >
                      Learn More
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PROJECTS: Ongoing, Completed & Upcoming with category filters */}
      <section id="projects" className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-10 md:gap-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-outline-variant pb-8">
            <div className="flex flex-col gap-3">
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                {HOME_CONTENT.selectedWorkSection.eyebrow}
              </span>
              <h2 className="font-headline text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.25] text-on-surface">
                {HOME_CONTENT.selectedWorkSection.title}
              </h2>
            </div>
            <Link
              href={HOME_CONTENT.selectedWorkSection.ctaHref}
              className="group inline-flex self-start sm:self-auto items-center gap-3 min-h-[44px] text-on-surface border-b border-champagne-gold pb-1 transition-colors duration-state-change hover:text-on-surface-variant"
            >
              <span className="font-label text-label-lg uppercase">
                {HOME_CONTENT.selectedWorkSection.ctaLabel}
              </span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-state-change group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <ProjectsGallery projects={projects} sheetStatus={sheetStatus} compact />
        </div>
      </section>

      {/* 6. WHY CHOOSE US */}
      <WhyChooseUsSection background="linen" />

      {/* 7. PROCESS: Four stages */}
      <section id="process" className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-12 md:gap-16">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-label text-label-md uppercase text-on-surface">
              {HOME_CONTENT.processSection.eyebrow}
            </span>
            <h2 className="font-headline text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.25] text-on-surface">
              {HOME_CONTENT.processSection.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-start">
            {HOME_CONTENT.processSection.stages.map((stage) => (
              <div key={stage.number} className="flex flex-col gap-5">
                <div
                  data-component-id="divider-numbered-step"
                  data-component-type="divider"
                  data-component-variant="numbered-step"
                  className="flex items-center gap-4"
                  role="separator"
                >
                  <span className="font-label text-label-md uppercase text-on-surface tabular-nums">
                    {stage.number}
                  </span>
                  <span className="h-px flex-1 bg-champagne-gold" />
                </div>
                <h3 className="font-headline text-headline-md text-on-surface">{stage.title}</h3>
                <p className="font-body text-body-md text-on-surface text-pretty">
                  {stage.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. TEAM PREVIEW: Links cleanly to /team */}
      <section id="team" className="bg-sand-linen py-section-sm sm:py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center">
            <div className="md:col-span-6 flex flex-col gap-3">
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                {HOME_CONTENT.teamSection.eyebrow}
              </span>
              <h2 className="font-headline text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.25] text-on-surface">
                {HOME_CONTENT.teamSection.title}
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-xl">
                {HOME_CONTENT.teamSection.description}
              </p>
            </div>
            <div className="md:col-span-6 flex md:justify-end">
              <Link
                href={HOME_CONTENT.teamSection.ctaHref}
                className="group inline-flex items-center gap-3 min-h-[48px] bg-matte-black text-warm-ivory px-7 py-3.5 font-label text-label-md uppercase transition-colors duration-state-change hover:bg-champagne-gold hover:text-on-accent"
              >
                <span>{HOME_CONTENT.teamSection.ctaLabel}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-state-change group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. INQUIRY & STUDIO CONTACT */}
      <section
        id="inquiry"
        className="bg-sand-beige py-section-sm sm:py-section-md md:py-section-lg pb-24 sm:pb-section-lg scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="flex flex-col gap-4">
                <div className="w-12 border-t-2 border-champagne-gold" />
                <span className="font-label text-label-md uppercase text-on-surface">
                  {HOME_CONTENT.inquirySection.eyebrow}
                </span>
                <h2 className="font-display text-[clamp(1.75rem,3.6vw,3rem)] leading-[1.15] text-on-surface">
                  {HOME_CONTENT.inquirySection.title}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {HOME_CONTENT.inquirySection.subtitle}
                </p>
              </div>

              <StudioContactCard
                variant="ivory"
                showOfficeHours
                showDirectionsButton
              />
              <GoogleMapEmbed compact />
            </div>

            <div className="lg:col-span-8">
              <EnquiryForm />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
