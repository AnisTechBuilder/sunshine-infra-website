import type { Metadata } from "next";
import { PAGE_SEO, PROJECTS, type ProjectFilterCategory } from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { ProjectsGallery } from "@/components/projects-gallery";
import { CtaBand } from "@/components/cta-band";
import { PlaceholderBadge } from "@/components/placeholder-badge";

export const metadata: Metadata = buildMetadata(PAGE_SEO.projects);

const VALID_FILTERS: ProjectFilterCategory[] = [
  "All",
  "Residential",
  "Commercial",
  "Interior",
  "Civil",
];

interface ProjectsPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = await searchParams;
  const requested = params.category as ProjectFilterCategory | undefined;
  const initialFilter: ProjectFilterCategory =
    requested && VALID_FILTERS.includes(requested) ? requested : "All";

  const statusCounts = {
    Completed: PROJECTS.filter((p) => p.status === "Completed").length,
    Ongoing: PROJECTS.filter((p) => p.status === "Ongoing").length,
    Concept: PROJECTS.filter((p) => p.status === "Concept").length,
  };

  return (
    <main className="pt-20">
      <section className="bg-warm-ivory py-section-md md:py-section-lg border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7 flex flex-col gap-4">
              <div className="w-12 border-t-2 border-champagne-gold" />
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-label text-label-md uppercase text-on-surface-variant">
                  Portfolio
                </span>
                <PlaceholderBadge label="Placeholder Portfolio Records" />
              </div>
              <h1 className="font-display text-display-xl-mobile md:text-display-lg text-on-surface text-balance">
                Selected commissions &amp; studies
              </h1>
            </div>
            <div className="md:col-span-4 md:col-start-9 flex flex-col gap-3">
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Every entry distinguishes project status—Completed, Ongoing, or Concept—and omits
                private client details unless explicitly approved.
              </p>
              <p className="font-label text-label-sm uppercase text-on-surface-variant tabular-nums">
                {statusCounts.Completed} Completed · {statusCounts.Ongoing} Ongoing ·{" "}
                {statusCounts.Concept} Concept (Placeholders)
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-warm-ivory py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <ProjectsGallery initialFilter={initialFilter} />
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
