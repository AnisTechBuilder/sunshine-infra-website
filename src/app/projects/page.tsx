import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PAGE_SEO, type ProjectFilterCategory, type ProjectStatus } from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { getPublicProjects } from "@/lib/projects-data";
import { ProjectsGallery } from "@/components/projects-gallery";
import { EnquiryCtaLink } from "@/components/enquiry-cta-link";
import { PlaceholderBadge } from "@/components/placeholder-badge";

export const metadata: Metadata = buildMetadata(PAGE_SEO.projects);

export const dynamic = "force-dynamic";

const VALID_FILTERS: ProjectFilterCategory[] = [
  "All",
  "Residential",
  "Commercial",
  "Interior",
  "Civil",
];

const VALID_STATUSES: ProjectStatus[] = ["upcoming", "ongoing", "completed"];

interface ProjectsPageProps {
  searchParams: Promise<{ category?: string; status?: string }>;
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = await searchParams;
  const requested = params.category as ProjectFilterCategory | undefined;
  const initialFilter: ProjectFilterCategory =
    requested && VALID_FILTERS.includes(requested) ? requested : "All";

  const requestedStatus = params.status as ProjectStatus | undefined;
  const initialStatus: "all" | ProjectStatus =
    requestedStatus && VALID_STATUSES.includes(requestedStatus) ? requestedStatus : "all";

  const projects = await getPublicProjects();
  const sampleCount = projects.filter((p) => p.isSample).length;

  return (
    <main className="pt-20 md:pt-24">
      <section className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7 flex flex-col gap-4">
              <div className="w-12 border-t-2 border-champagne-gold" />
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-label text-label-md uppercase text-on-surface-variant">
                  Portfolio
                </span>
                {sampleCount > 0 && <PlaceholderBadge label="SAMPLE PROJECTS" />}
              </div>
              <h1 className="font-display text-[clamp(1.875rem,4vw,3rem)] leading-[1.18] text-on-surface text-balance">
                Selected commissions &amp; studies
              </h1>
            </div>
            <div className="md:col-span-4 md:col-start-9 flex flex-col gap-3">
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Filter commissions by discipline and stage. Entries marked SAMPLE remain
                illustrative until replaced by verified studio projects.
              </p>
              <p className="font-label text-label-sm uppercase text-on-surface-variant tabular-nums">
                {projects.length} Published Project{projects.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <ProjectsGallery
            projects={projects}
            initialFilter={initialFilter}
            initialStatus={initialStatus}
          />
        </div>
      </section>

      {/* Closing navigation links: Back to Home + Inquiry */}
      <section className="bg-sand-beige py-section-sm md:py-section-md border-t border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md uppercase text-on-surface">
              Continue Exploring
            </span>
            <h2 className="font-headline text-[clamp(1.375rem,2.6vw,1.75rem)] text-on-surface">
              Have a site or interior brief in mind?
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] border border-matte-black px-6 py-3 font-label text-label-md uppercase text-on-surface transition-colors hover:bg-matte-black hover:text-warm-ivory"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Home
            </Link>
            <EnquiryCtaLink
              href="/#inquiry"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] bg-primary text-on-primary px-7 py-3 font-label text-label-md uppercase transition-colors hover:bg-antique-gold hover:text-on-accent"
            >
              <span>Inquiry</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </EnquiryCtaLink>
          </div>
        </div>
      </section>
    </main>
  );
}
