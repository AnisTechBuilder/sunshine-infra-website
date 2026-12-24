import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PROJECTS } from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/cta-band";
import { ProjectLightbox } from "@/components/project-lightbox";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = true;

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) {
    return { title: "Project Not Found" };
  }
  return buildMetadata({
    title: project.title,
    description: project.shortDescription,
  });
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const projectIndex = PROJECTS.findIndex((p) => p.slug === slug);

  if (projectIndex === -1) {
    notFound();
  }

  const project = PROJECTS[projectIndex];
  const nextProject = PROJECTS.length > 1 ? PROJECTS[(projectIndex + 1) % PROJECTS.length] : null;

  return (
    <main className="pt-20">
      {/* Header & Metadata */}
      <section className="bg-warm-ivory py-section-sm sm:py-section-md border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-8 sm:gap-10">
          <div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 min-h-[44px] font-label text-label-md uppercase text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to Projects
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <span className="font-label text-label-md uppercase text-antique-gold">
                {project.category} · {project.status}
              </span>
              <h1 className="font-display text-[clamp(1.875rem,4vw,3rem)] leading-[1.18] text-on-surface text-balance">
                {project.title}
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                {project.shortDescription}
              </p>
            </div>

            <div className="lg:col-span-5 bg-sand-linen border border-outline-variant p-6 grid grid-cols-2 gap-6">
              <div>
                <p className="font-label text-label-sm uppercase text-on-surface-variant">
                  Category
                </p>
                <p className="font-body text-body-md text-on-surface mt-1">{project.category}</p>
              </div>
              <div>
                <p className="font-label text-label-sm uppercase text-on-surface-variant">Status</p>
                <p className="font-body text-body-md text-on-surface mt-1">{project.status}</p>
              </div>
              {project.location && (
                <div>
                  <p className="font-label text-label-sm uppercase text-on-surface-variant">
                    Location
                  </p>
                  <p className="font-body text-body-md text-on-surface mt-1">{project.location}</p>
                </div>
              )}
              {project.stageOrYear && (
                <div>
                  <p className="font-label text-label-sm uppercase text-on-surface-variant">
                    Stage / Year
                  </p>
                  <p className="font-body text-body-md text-on-surface mt-1">
                    {project.stageOrYear}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Overview & Scope */}
      <section className="bg-sand-linen py-section-sm sm:py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="w-12 border-t-2 border-champagne-gold" />
              <h2 className="font-headline text-[clamp(1.5rem,3vw,1.75rem)] text-on-surface">
                Project Overview
              </h2>
              {project.description.map((paragraph, index) => (
                <p key={index} className="font-body text-body-md text-on-surface text-pretty">
                  {paragraph}
                </p>
              ))}
            </div>

            {project.scope.length > 0 && (
              <div className="lg:col-span-5 bg-warm-ivory border border-outline-variant p-6 sm:p-8">
                <h3 className="font-label text-label-md uppercase text-antique-gold mb-4">
                  Scope of Services
                </h3>
                <ul className="flex flex-col gap-3">
                  {project.scope.map((item) => (
                    <li
                      key={item}
                      className="font-body text-body-sm text-on-surface border-b border-outline-variant/60 pb-2 last:border-none last:pb-0"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Photo Gallery + Lightbox */}
      {project.photos.length > 0 && (
        <section className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg border-b border-outline-variant">
          <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-8 sm:gap-10">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                Gallery
              </span>
              <h2 className="font-headline text-[clamp(1.5rem,3vw,1.75rem)] text-on-surface">
                Project Photographs
              </h2>
            </div>
            <ProjectLightbox projectTitle={project.title} photos={project.photos} />
          </div>
        </section>
      )}

      {/* Next Project Link */}
      {nextProject && (
        <section className="bg-warm-ivory py-12 border-b border-outline-variant">
          <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="font-label text-label-md uppercase text-on-surface-variant">
              Next Project
            </span>
            <Link
              href={`/projects/${nextProject.slug}`}
              className="group inline-flex items-center gap-3 min-h-[44px] font-headline text-[clamp(1.25rem,2.5vw,1.5rem)] text-on-surface hover:text-antique-gold transition-colors"
            >
              {nextProject.title}
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      <CtaBand />
    </main>
  );
}
