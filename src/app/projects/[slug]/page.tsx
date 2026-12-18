import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { getPublicProjectBySlug, getPublicProjects } from "@/lib/projects-data";
import { CtaBand } from "@/components/cta-band";
import { PlaceholderBadge } from "@/components/placeholder-badge";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);
  if (!project) {
    return { title: "Project Not Found" };
  }
  return buildMetadata({
    title: project.title,
    description: project.summary,
  });
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const allProjects = await getPublicProjects();
  const projectIndex = allProjects.findIndex((p) => p.slug === slug);

  if (projectIndex === -1) {
    notFound();
  }

  const project = allProjects[projectIndex];
  const nextProject = allProjects[(projectIndex + 1) % allProjects.length];

  return (
    <main className="pt-20 md:pt-24">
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
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-label text-label-md uppercase text-antique-gold">
                  {project.category}
                </span>
                <span className="px-2.5 py-1 bg-matte-black text-warm-ivory font-label text-label-sm uppercase">
                  {project.status}
                </span>
                {project.isSample && <PlaceholderBadge label="SAMPLE" />}
              </div>
              <h1 className="font-display text-[clamp(1.875rem,4vw,3rem)] leading-[1.18] text-on-surface text-balance">
                {project.title}
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                {project.summary}
              </p>
            </div>

            <div className="lg:col-span-5 bg-sand-linen border border-outline-variant p-6 grid grid-cols-2 gap-5">
              <div>
                <p className="font-label text-label-sm uppercase text-on-surface-variant">
                  Location
                </p>
                <p className="font-body text-body-md text-on-surface mt-1">{project.location}</p>
              </div>
              <div>
                <p className="font-label text-label-sm uppercase text-on-surface-variant">Status</p>
                <p className="font-body text-body-md text-on-surface capitalize mt-1">
                  {project.status} ({project.progressPercent}%)
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm uppercase text-on-surface-variant">
                  Start Date
                </p>
                <p className="font-body text-body-sm text-on-surface mt-1">
                  {project.startDate ?? "Date Placeholder"}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm uppercase text-on-surface-variant">
                  {project.status === "completed" ? "Completed Date" : "Target Date"}
                </p>
                <p className="font-body text-body-sm text-on-surface mt-1">
                  {project.status === "completed"
                    ? project.completedDate ?? "Date Placeholder"
                    : project.targetDate ?? "Date Placeholder"}
                </p>
              </div>
              <div className="col-span-2 pt-2 border-t border-outline-variant/60">
                <div className="flex items-center justify-between font-label text-label-sm uppercase text-antique-gold mb-1.5">
                  <span>Progress</span>
                  <span className="tabular-nums">{project.progressPercent}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={project.progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${project.title} progress`}
                  className="w-full h-2 bg-warm-ivory overflow-hidden"
                >
                  <div
                    className="h-full bg-champagne-gold"
                    style={{ width: `${project.progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Hero Image */}
      <section className="bg-warm-ivory pt-10 sm:pt-12 pb-section-sm sm:pb-section-md">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="relative aspect-[16/9] w-full bg-surface-container border border-outline-variant overflow-hidden">
            <Image
              src={project.coverImage}
              alt={project.coverImageAlt}
              width={1600}
              height={900}
              priority
              sizes="(max-width: 768px) 100vw, 1312px"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Narrative, Scope & Materials */}
      <section className="bg-sand-linen py-section-sm sm:py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="w-12 border-t-2 border-champagne-gold" />
              <h2 className="font-headline text-[clamp(1.5rem,3vw,1.75rem)] text-on-surface">
                Architectural overview
              </h2>
              {project.description.map((paragraph, index) => (
                <p key={index} className="font-body text-body-md text-on-surface text-pretty">
                  {paragraph}
                </p>
              ))}
              <p className="font-body text-body-sm text-on-surface-variant border-l-2 border-champagne-gold pl-4">
                Note: Client identities, exact site addresses, and construction drawings are withheld
                unless explicit permission is granted.
              </p>
            </div>

            {(project.scope.length > 0 || project.materials.length > 0) && (
              <div className="lg:col-span-4 lg:col-start-9 flex flex-col gap-8">
                {project.scope.length > 0 && (
                  <div className="bg-warm-ivory border-t-2 border-champagne-gold p-6 flex flex-col gap-4">
                    <span className="font-label text-label-md uppercase text-antique-gold">
                      Project Scope
                    </span>
                    <ul className="flex flex-col gap-2.5">
                      {project.scope.map((item) => (
                        <li key={item} className="font-body text-body-sm text-on-surface">
                          · {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {project.materials.length > 0 && (
                  <div className="bg-warm-ivory border-t-2 border-champagne-gold p-6 flex flex-col gap-4">
                    <span className="font-label text-label-md uppercase text-antique-gold">
                      Material Palette
                    </span>
                    <ul className="flex flex-col gap-2.5">
                      {project.materials.map((item) => (
                        <li key={item} className="font-body text-body-sm text-on-surface">
                          · {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-10">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md uppercase text-on-surface-variant">
              Project Gallery
            </span>
            <h2 className="font-headline text-[clamp(1.5rem,3vw,1.75rem)] text-on-surface">
              Selected plates &amp; studies
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {project.gallery.map((item, idx) => (
              <figure key={item.id ?? idx} className="flex flex-col gap-3">
                <div className="relative aspect-[4/3] w-full bg-surface-container border border-outline-variant overflow-hidden">
                  <Image
                    src={item.url}
                    alt={item.caption || project.title}
                    width={1200}
                    height={900}
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="w-full h-full object-cover"
                  />
                </div>
                {item.caption && (
                  <figcaption className="font-body text-body-sm text-on-surface-variant">
                    {item.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>

          <div className="pt-6 border-t border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <Link
              href={`/contact?service=${encodeURIComponent(project.category)}#enquiry`}
              className="inline-flex items-center justify-center min-h-[44px] bg-champagne-gold text-on-accent px-7 py-3.5 font-label text-label-md uppercase hover:bg-antique-gold transition-colors"
            >
              Discuss a similar project
            </Link>
            {nextProject && nextProject.slug !== project.slug && (
              <Link
                href={`/projects/${nextProject.slug}`}
                className="group inline-flex items-center gap-2 min-h-[44px] font-label text-label-md uppercase text-on-surface hover:text-antique-gold"
              >
                Next project: {nextProject.title}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
          </div>
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
