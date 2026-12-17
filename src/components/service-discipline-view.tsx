import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  EXPERTISE_DISCIPLINES,
  PROJECTS,
  type ExpertiseDiscipline,
} from "@content/site-content";
import { CtaBand } from "@/components/cta-band";
import { PlaceholderBadge } from "@/components/placeholder-badge";

interface ServiceDisciplineViewProps {
  discipline: ExpertiseDiscipline;
}

export function ServiceDisciplineView({ discipline }: ServiceDisciplineViewProps) {
  const relatedProjects = PROJECTS.filter(
    (project) => project.filterCategory === discipline.filterKey
  );
  const otherDisciplines = EXPERTISE_DISCIPLINES.filter(
    (item) => item.slug !== discipline.slug
  );

  return (
    <main className="pt-20">
      {/* Intro Header */}
      <section className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <span className="font-label text-label-md uppercase text-antique-gold">
                  {discipline.eyebrow}
                </span>
                {discipline.isPlaceholder && <PlaceholderBadge label="Placeholder Visuals" />}
              </div>
              <h1 className="font-display text-[clamp(1.875rem,4vw,3rem)] leading-[1.18] text-on-surface text-balance">
                {discipline.heroTitle}
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                {discipline.heroSummary}
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href={`/contact?service=${encodeURIComponent(discipline.title)}#enquiry`}
                  className="inline-flex items-center justify-center min-h-[48px] bg-champagne-gold text-on-accent px-7 py-3.5 font-label text-label-lg uppercase transition-colors duration-state-change hover:bg-antique-gold"
                >
                  Enquire About {discipline.title}
                </Link>
                <Link
                  href={`/projects?category=${encodeURIComponent(discipline.filterKey)}`}
                  className="inline-flex items-center justify-center min-h-[48px] border border-matte-black text-on-surface px-7 py-3.5 font-label text-label-lg uppercase transition-colors duration-state-change hover:bg-matte-black hover:text-warm-ivory"
                >
                  View {discipline.filterKey} Work
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full bg-surface-container border border-outline-variant overflow-hidden">
                <Image
                  src={discipline.image}
                  alt={discipline.imageAlt}
                  width={1200}
                  height={900}
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Approach & Scope */}
      <section className="bg-sand-linen py-section-sm sm:py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 flex flex-col gap-5">
              <div className="w-12 border-t-2 border-champagne-gold" />
              <h2 className="font-headline text-[clamp(1.5rem,3vw,2.25rem)] text-on-surface">
                Studio approach
              </h2>
              {discipline.overview.map((paragraph, index) => (
                <p key={index} className="font-body text-body-md text-on-surface text-pretty">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="lg:col-span-6 lg:col-start-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="bg-warm-ivory border-t-2 border-champagne-gold p-6 flex flex-col gap-4">
                <span className="font-label text-label-md uppercase text-antique-gold">
                  Deliverables
                </span>
                <ul className="flex flex-col gap-3">
                  {discipline.deliverables.map((item) => (
                    <li
                      key={item}
                      className="font-body text-body-sm text-on-surface border-b border-outline-variant/60 pb-2 last:border-none last:pb-0"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-warm-ivory border-t-2 border-champagne-gold p-6 flex flex-col gap-4">
                <span className="font-label text-label-md uppercase text-antique-gold">
                  Typologies
                </span>
                <ul className="flex flex-col gap-3">
                  {discipline.typologies.map((item) => (
                    <li
                      key={item}
                      className="font-body text-body-sm text-on-surface border-b border-outline-variant/60 pb-2 last:border-none last:pb-0"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Sample Projects */}
      {relatedProjects.length > 0 && (
        <section className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg border-b border-outline-variant">
          <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-10 md:gap-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant pb-6">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md uppercase text-on-surface-variant">
                  Portfolio
                </span>
                <h2 className="font-headline text-[clamp(1.5rem,3vw,2.25rem)] text-on-surface">
                  {discipline.title} commissions
                </h2>
              </div>
              <Link
                href="/projects"
                className="group inline-flex items-center gap-2 min-h-[44px] border-b border-champagne-gold pb-1 font-label text-label-lg uppercase text-on-surface hover:text-on-surface-variant"
              >
                All projects
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {relatedProjects.map((project) => (
                <Link
                  key={project.slug}
                  href={`/projects/${project.slug}`}
                  className="group flex flex-col gap-4"
                >
                  <div className="relative aspect-[16/10] w-full bg-surface-container border border-outline-variant overflow-hidden">
                    <Image
                      src={project.coverImage}
                      alt={project.coverImageAlt}
                      width={1600}
                      height={1000}
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="w-full h-full object-cover transition-transform duration-hover-reveal group-hover:scale-105"
                    />
                    {project.isPlaceholder && (
                      <div className="absolute top-3 left-3">
                        <PlaceholderBadge label="SAMPLE PROJECT" tone="dark" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-md uppercase text-on-surface-variant">
                      {project.category} · {project.status}
                    </span>
                    <h3 className="font-headline text-headline-md text-on-surface group-hover:text-antique-gold transition-colors">
                      {project.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Other Services */}
      <section className="bg-warm-ivory py-section-sm md:py-section-md">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-8">
          <span className="font-label text-label-md uppercase text-on-surface-variant">
            Other Disciplines
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {otherDisciplines.map((item) => (
              <Link
                key={item.slug}
                href={`/services/${item.slug}`}
                className="group bg-sand-linen/70 border-t-2 border-champagne-gold p-6 flex flex-col justify-between gap-4 transition-transform duration-hover-reveal hover:-translate-y-1"
              >
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-md uppercase text-on-surface-variant tabular-nums">
                    {item.number}
                  </span>
                  <h3 className="font-headline text-headline-sm text-on-surface">
                    {item.title}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-2 min-h-[36px] font-label text-label-sm uppercase text-on-surface group-hover:text-antique-gold">
                  Explore discipline <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
