import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  EXPERTISE_DISCIPLINES,
  HOME_CONTENT,
  PROJECTS,
  TEAM_MEMBERS,
} from "@content/site-content";
import { CtaBand } from "@/components/cta-band";
import { EnquiryCtaLink } from "@/components/enquiry-cta-link";
import { PlaceholderBadge } from "@/components/placeholder-badge";

export default function HomePage() {
  const featuredProjects = PROJECTS.filter((project) => project.featuredOnHome).slice(0, 4);

  return (
    <main>
      {/* 2. HERO: Full-bleed architectural photograph at golden hour */}
      <section
        id="hero"
        className="relative min-h-[760px] md:min-h-[820px] flex items-end bg-matte-black overflow-hidden"
      >
        <Image
          src={HOME_CONTENT.hero.image}
          alt={HOME_CONTENT.hero.imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-matte-black/70" />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin pt-32 pb-20 md:pb-24">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-9 flex flex-col gap-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-label text-label-md uppercase text-champagne-gold">
                  {HOME_CONTENT.hero.eyebrow}
                </span>
                {HOME_CONTENT.hero.isPlaceholder && (
                  <PlaceholderBadge label="Placeholder Visual" tone="dark" />
                )}
              </div>
              <h1
                data-component-id="typography-display"
                data-component-type="typography"
                data-component-variant="display"
                className="font-display text-display-xl-mobile md:text-display-xl text-warm-ivory text-balance max-w-3xl"
              >
                {HOME_CONTENT.hero.headline}
              </h1>
              <p className="font-body text-body-lg text-warm-ivory max-w-xl text-pretty">
                {HOME_CONTENT.hero.subheadline}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href={HOME_CONTENT.hero.primaryCta.href}
                  data-component-id="button-primary"
                  data-component-type="button"
                  data-component-variant="primary"
                  className="shrink-0 inline-flex items-center justify-center bg-champagne-gold text-on-accent px-8 py-4 rounded-none uppercase transition-colors duration-state-change ease-state-change hover:bg-antique-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-ivory"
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
                  className="shrink-0 inline-flex items-center justify-center border border-warm-ivory text-warm-ivory bg-transparent px-8 py-4 rounded-none uppercase transition-colors duration-state-change ease-state-change hover:bg-warm-ivory hover:text-matte-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
                >
                  <span className="font-label text-label-lg uppercase">
                    {HOME_CONTENT.hero.secondaryCta.label}
                  </span>
                </EnquiryCtaLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. STUDIO INTRODUCTION: Asymmetric layout with generous whitespace */}
      <section id="about" className="bg-warm-ivory py-section-md md:py-section-lg">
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

            <div className="md:col-span-8 md:col-start-5 flex flex-col gap-8">
              <h2 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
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
                  className="group inline-flex items-center gap-3 text-on-surface border-b border-champagne-gold pb-1 transition-colors duration-state-change ease-state-change hover:text-on-surface-variant focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-antique-gold"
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

      {/* 4. EXPERTISE: Four service cards in a row */}
      <section id="services" className="bg-sand-linen py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-12 md:gap-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-end">
            <div className="md:col-span-6 flex flex-col gap-3">
              <span className="font-label text-label-md uppercase text-on-surface">
                {HOME_CONTENT.expertiseSection.eyebrow}
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                {HOME_CONTENT.expertiseSection.title}
              </h2>
            </div>
            <div className="md:col-span-5 md:col-start-8">
              <p className="font-body text-body-md text-on-surface text-pretty">
                {HOME_CONTENT.expertiseSection.description}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
            {EXPERTISE_DISCIPLINES.map((discipline) => (
              <Link
                key={discipline.slug}
                href={`/services/${discipline.slug}`}
                data-component-id="card-action"
                data-component-type="card"
                data-component-variant="action"
                className="group h-full flex flex-col justify-between gap-6 bg-warm-ivory border-t-2 border-champagne-gold pt-6 pb-8 px-6 transition-transform duration-hover-reveal ease-hover-reveal hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-antique-gold"
              >
                <div className="flex flex-col gap-4">
                  <span className="font-label text-label-md uppercase text-on-surface tabular-nums">
                    {discipline.number}
                  </span>
                  <h3 className="font-headline text-headline-md text-on-surface">
                    {discipline.title}
                  </h3>
                </div>
                <div>
                  <p className="font-body text-body-md text-on-surface text-pretty">
                    {discipline.shortDescription}
                  </p>
                </div>
                <div className="pt-2">
                  <span className="font-label text-label-sm uppercase text-on-surface group-hover:text-on-surface-variant transition-colors duration-state-change">
                    View discipline
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SELECTED WORK: Asymmetric project grid with large image cards */}
      <section id="projects" className="bg-warm-ivory py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-12 md:gap-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-outline-variant pb-8">
            <div className="flex flex-col gap-3">
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                {HOME_CONTENT.selectedWorkSection.eyebrow}
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                {HOME_CONTENT.selectedWorkSection.title}
              </h2>
            </div>
            <Link
              href={HOME_CONTENT.selectedWorkSection.ctaHref}
              className="group inline-flex self-start sm:self-auto items-center gap-3 text-on-surface border-b border-champagne-gold pb-1 transition-colors duration-state-change hover:text-on-surface-variant"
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

          <div className="grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-12 md:gap-y-16 items-stretch">
            {featuredProjects.map((project) => {
              const isWide = project.aspectVariant === "wide";
              return (
                <div
                  key={project.slug}
                  className={isWide ? "md:col-span-7" : "md:col-span-5"}
                >
                  <Link
                    href={`/projects/${project.slug}`}
                    data-component-id="card-interactive"
                    data-component-type="card"
                    data-component-variant="interactive"
                    className="group flex flex-col gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-antique-gold"
                  >
                    <div
                      className={`relative w-full bg-surface-container border border-outline-variant overflow-hidden ${
                        isWide ? "aspect-[16/10]" : "aspect-[4/3]"
                      }`}
                    >
                      <Image
                        src={project.coverImage}
                        alt={project.coverImageAlt}
                        fill
                        sizes={
                          isWide
                            ? "(max-width: 768px) 100vw, 58vw"
                            : "(max-width: 768px) 100vw, 42vw"
                        }
                        className="object-cover transition-transform duration-hover-reveal ease-hover-reveal group-hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                        <PlaceholderBadge label={project.status} tone="dark" />
                        {project.isPlaceholder && (
                          <PlaceholderBadge label="Placeholder" tone="dark" />
                        )}
                      </div>
                    </div>
                    <header className="flex flex-col gap-1">
                      <p className="font-label text-label-md uppercase text-on-surface-variant">
                        {project.category}
                      </p>
                      <h3 className="font-headline text-headline-md text-on-surface group-hover:text-on-surface-variant transition-colors duration-state-change">
                        {project.title}
                      </h3>
                    </header>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. PROCESS: Horizontal layout showing four stages */}
      <section id="process" className="bg-sand-linen py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-12 md:gap-16">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-label text-label-md uppercase text-on-surface">
              {HOME_CONTENT.processSection.eyebrow}
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              {HOME_CONTENT.processSection.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-start">
            {HOME_CONTENT.processSection.stages.map((stage) => (
              <div key={stage.number} className="flex flex-col gap-6">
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

      {/* 7. TEAM: Calm grid of team portraits */}
      <section id="team" className="bg-warm-ivory py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-12 md:gap-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-end">
            <div className="md:col-span-6 flex flex-col gap-3">
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                {HOME_CONTENT.teamSection.eyebrow}
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                {HOME_CONTENT.teamSection.title}
              </h2>
            </div>
            <div className="md:col-span-5 md:col-start-8 flex flex-col gap-4">
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                {HOME_CONTENT.teamSection.description}
              </p>
              <div>
                <Link
                  href={HOME_CONTENT.teamSection.ctaHref}
                  className="group inline-flex items-center gap-2 border-b border-champagne-gold pb-1 font-label text-label-md uppercase text-on-surface hover:text-on-surface-variant"
                >
                  {HOME_CONTENT.teamSection.ctaLabel}
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
            {TEAM_MEMBERS.map((member) => (
              <article
                key={member.id}
                data-component-id="card-elevated"
                data-component-type="card"
                data-component-variant="elevated"
                className="flex flex-col gap-4 bg-transparent"
              >
                <div className="relative aspect-[3/4] w-full bg-surface-container-low border border-outline-variant flex items-center justify-center overflow-hidden">
                  {member.portraitImage ? (
                    <Image
                      src={member.portraitImage}
                      alt={member.portraitAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 px-4 text-center">
                      <span className="font-label text-label-md uppercase text-on-surface">
                        Portrait
                      </span>
                      {member.isPlaceholder && <PlaceholderBadge label="Placeholder" />}
                    </div>
                  )}
                </div>
                <header className="flex flex-col gap-1">
                  <h3 className="font-headline text-headline-sm text-on-surface">{member.name}</h3>
                  <p className="font-label text-label-md uppercase text-on-surface-variant">
                    {member.role}
                  </p>
                </header>
                <div>
                  <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                    {member.bio}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CALL TO ACTION: Full-width sand-beige band */}
      <CtaBand />
    </main>
  );
}
