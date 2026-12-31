import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PAGE_SEO } from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { getProjectsFromSheet } from "@/lib/projects-sheet";
import { ProjectsGallery } from "@/components/projects-gallery";
import { EnquiryCtaLink } from "@/components/enquiry-cta-link";

export const metadata: Metadata = buildMetadata(PAGE_SEO.projects);

export const revalidate = 600;

interface ProjectsPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = await searchParams;
  const requested = params.category;
  const initialFilter: "All" | "Residential" | "Commercial" =
    requested === "Residential" || requested === "Commercial" ? requested : "All";

  const sheetResult = await getProjectsFromSheet();

  return (
    <main className="pt-20">
      <section className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7 flex flex-col gap-4">
              <div className="w-12 border-t-2 border-champagne-gold" />
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                Portfolio
              </span>
              <h1 className="font-display text-[clamp(1.875rem,4vw,3rem)] leading-[1.18] text-on-surface text-balance">
                Residential &amp; Commercial Projects
              </h1>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Architectural exterior presentations and elevations across residential bungalows,
                multi-storey buildings, and commercial facades.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <ProjectsGallery
            projects={sheetResult.projects}
            sheetStatus={sheetResult.status}
            initialFilter={initialFilter}
          />
        </div>
      </section>

      {/* Closing navigation links */}
      <section className="bg-sand-beige py-section-sm md:py-section-md border-t border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md uppercase text-on-surface">
              Continue Exploring
            </span>
            <h2 className="font-headline text-[clamp(1.375rem,2.6vw,1.75rem)] text-on-surface">
              Have a project brief ready to discuss?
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
              <span>Request a Quote</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </EnquiryCtaLink>
          </div>
        </div>
      </section>
    </main>
  );
}
