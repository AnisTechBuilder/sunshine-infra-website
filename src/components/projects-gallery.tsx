"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, MapPin, X } from "lucide-react";
import type { SheetProject } from "@/lib/projects-sheet";
import { ProjectImage } from "@/components/project-image";

type CategoryFilter = "All" | "Residential" | "Commercial";

const FILTER_BUTTONS: CategoryFilter[] = ["All", "Residential", "Commercial"];

const STATUS_SECTIONS: Array<{
  status: "Ongoing" | "Completed" | "Upcoming";
  title: string;
  description: string;
}> = [
  {
    status: "Ongoing",
    title: "Ongoing Projects",
    description:
      "Projects currently under execution, with stage details where confirmed.",
  },
  {
    status: "Completed",
    title: "Completed Projects",
    description:
      "Delivered residential and commercial projects approved for showcase.",
  },
  {
    status: "Upcoming",
    title: "Upcoming Projects",
    description:
      "Confirmed or planned projects permitted for announcement.",
  },
];

interface ProjectsGalleryProps {
  projects?: SheetProject[];
  sheetStatus?: "ok" | "unconfigured" | "error";
  initialFilter?: CategoryFilter;
  compact?: boolean;
}

export function ProjectsGallery({
  projects = [],
  sheetStatus = "unconfigured",
  initialFilter = "All",
  compact = false,
}: ProjectsGalleryProps) {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>(initialFilter);
  const [lightboxProject, setLightboxProject] = useState<SheetProject | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    if (!lightboxProject) return;
    function handleKey(event: KeyboardEvent) {
      if (!lightboxProject) return;
      if (event.key === "Escape") {
        setLightboxProject(null);
      } else if (event.key === "ArrowRight" && lightboxProject.photos.length > 0) {
        setLightboxIndex((prev) => (prev + 1) % lightboxProject.photos.length);
      } else if (event.key === "ArrowLeft" && lightboxProject.photos.length > 0) {
        setLightboxIndex(
          (prev) =>
            (prev - 1 + lightboxProject.photos.length) % lightboxProject.photos.length
        );
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [lightboxProject]);

  if (sheetStatus !== "ok") {
    return (
      <div className="bg-sand-linen/70 border border-outline-variant p-8 sm:p-10">
        <p className="font-headline text-headline-sm text-on-surface mb-2">
          Projects portfolio unavailable right now
        </p>
        <p className="font-body text-body-sm text-on-surface-variant max-w-2xl text-pretty">
          The project list could not be loaded at the moment. Please check back shortly or contact
          our studio directly to view recent work.
        </p>
      </div>
    );
  }

  const filteredProjects =
    activeFilter === "All"
      ? projects
      : projects.filter((project) => project.category === activeFilter);

  const visibleProjects = compact ? filteredProjects.slice(0, 6) : filteredProjects;

  const hasAnyCategorizedStatus = visibleProjects.some((p) => Boolean(p.status));

  return (
    <div className="flex flex-col gap-10 md:gap-12">
      {/* Category Filters: All, Residential, Commercial */}
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="flex flex-nowrap sm:flex-wrap items-center gap-3 overflow-x-auto whitespace-nowrap -mx-page-margin-mobile px-page-margin-mobile sm:mx-0 sm:px-0 border-b border-outline-variant pb-5"
      >
        {FILTER_BUTTONS.map((category) => {
          const isActive = activeFilter === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveFilter(category)}
              className={`shrink-0 min-h-[44px] px-5 py-2.5 font-label text-label-md uppercase border transition-colors duration-state-change ${
                isActive
                  ? "bg-matte-black text-warm-ivory border-matte-black"
                  : "bg-transparent text-on-surface border-outline-variant hover:border-champagne-gold"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Main Project Grid (all published Residential / Commercial rows, including unconfirmed status) */}
      {visibleProjects.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {visibleProjects.map((project) => {
            const coverPhoto = project.photos[0];
            return (
              <article
                key={project.slug}
                className="flex flex-col bg-warm-ivory border border-outline-variant"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (project.photos.length > 0) {
                      setLightboxProject(project);
                      setLightboxIndex(0);
                    }
                  }}
                  aria-label={`View photographs for ${project.title}`}
                  className="group relative aspect-[4/3] w-full bg-surface-container-low border-b border-outline-variant overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-gold"
                >
                  {coverPhoto ? (
                    <ProjectImage
                      src={coverPhoto.src}
                      rawUrl={coverPhoto.rawUrl}
                      alt={coverPhoto.alt}
                      className="w-full h-full object-cover transition-transform duration-hover-reveal ease-hover-reveal group-hover:scale-105"
                    />
                  ) : (
                    <ProjectImage src="" alt={project.title} />
                  )}

                  {project.photos.length > 0 && (
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-matte-black/80 text-warm-ivory px-3 py-1.5 font-label text-label-sm uppercase">
                      <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                      {project.photos.length > 1 ? `${project.photos.length} Photos` : "View"}
                    </span>
                  )}
                </button>

                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-label text-label-sm uppercase text-antique-gold">
                        {project.category}
                        {project.status ? ` · ${project.status}` : ""}
                        {project.year ? ` · ${project.year}` : ""}
                      </span>
                    </div>
                    <h3 className="font-headline text-headline-sm text-on-surface">
                      {project.title}
                    </h3>
                    {project.location ? (
                      <p className="inline-flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
                        <MapPin className="w-3.5 h-3.5 text-champagne-gold shrink-0" aria-hidden="true" />
                        <span>{project.location}</span>
                      </p>
                    ) : null}
                    {project.description ? (
                      <p className="font-body text-body-sm text-on-surface-variant text-pretty pt-1">
                        {project.description}
                      </p>
                    ) : null}
                  </div>

                  {project.photos.length > 1 && (
                    <div className="flex items-center gap-2 pt-3 border-t border-outline-variant/60">
                      {project.photos.slice(0, 5).map((photo, idx) => (
                        <button
                          key={`${photo.src}-${idx}`}
                          type="button"
                          onClick={() => {
                            setLightboxProject(project);
                            setLightboxIndex(idx);
                          }}
                          aria-label={`Open ${project.title} photo ${idx + 1}`}
                          className="relative w-12 h-9 border border-outline-variant overflow-hidden hover:border-champagne-gold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-gold"
                        >
                          <ProjectImage
                            src={photo.src}
                            rawUrl={photo.rawUrl}
                            alt={photo.alt}
                            width={160}
                            height={120}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-sand-linen/60 border border-outline-variant p-8 sm:p-10">
          <p className="font-headline text-headline-sm text-on-surface mb-1">
            Projects coming soon.
          </p>
          <p className="font-body text-body-sm text-on-surface-variant max-w-xl text-pretty">
            No {activeFilter === "All" ? "" : `${activeFilter.toLowerCase()} `}projects are
            published in this view yet.
          </p>
        </div>
      )}

      {/* Ongoing, Completed & Upcoming status structure preserved on /projects */}
      {!compact && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 pt-4 border-t border-outline-variant">
          {STATUS_SECTIONS.map((section) => {
            const matching = visibleProjects.filter((p) => p.status === section.status);
            return (
              <div
                key={section.status}
                className="bg-sand-linen/60 border-t-2 border-champagne-gold p-6 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    {section.title}
                  </h2>
                  <span className="px-2.5 py-0.5 border border-champagne-gold/70 font-label text-label-sm uppercase text-antique-gold">
                    {section.status}
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                  {section.description}
                </p>
                {matching.length > 0 ? (
                  <ul className="border-t border-outline-variant pt-3 flex flex-col gap-2">
                    {matching.map((item) => (
                      <li key={item.slug}>
                        <button
                          type="button"
                          onClick={() => {
                            setLightboxProject(item);
                            setLightboxIndex(0);
                          }}
                          className="text-left font-body text-body-sm text-on-surface hover:text-antique-gold underline decoration-champagne-gold/50 underline-offset-4"
                        >
                          {item.title}
                          {item.location ? ` — ${item.location}` : ""}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="border-t border-outline-variant pt-3 font-body text-body-sm text-on-surface-variant">
                    {hasAnyCategorizedStatus
                      ? `No ${section.status.toLowerCase()} projects listed.`
                      : "Status confirmation pending from studio."}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Multi-photo Lightbox Dialog */}
      {lightboxProject && lightboxProject.photos[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${lightboxProject.title} photo gallery`}
          className="fixed inset-0 z-50 bg-matte-black/95 text-warm-ivory flex flex-col justify-between p-4 sm:p-8"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col">
              <span className="font-label text-label-sm uppercase text-champagne-gold">
                {lightboxProject.category}
                {lightboxProject.location ? ` · ${lightboxProject.location}` : ""}
              </span>
              <span className="font-headline text-headline-sm text-warm-ivory">
                {lightboxProject.title} ({lightboxIndex + 1} / {lightboxProject.photos.length})
              </span>
            </div>
            <button
              type="button"
              aria-label="Close gallery"
              onClick={() => setLightboxProject(null)}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-warm-ivory/40 hover:border-champagne-gold hover:text-champagne-gold"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center my-4 min-h-0">
            <div className="w-full max-w-5xl max-h-[75vh] flex items-center justify-center">
              <ProjectImage
                src={lightboxProject.photos[lightboxIndex].src}
                rawUrl={lightboxProject.photos[lightboxIndex].rawUrl}
                alt={lightboxProject.photos[lightboxIndex].alt}
                className="max-h-[75vh] w-auto max-w-full object-contain"
                priority
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <p className="font-body text-body-sm text-warm-ivory/90">
              {lightboxProject.photos[lightboxIndex].alt}
            </p>
            {lightboxProject.photos.length > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setLightboxIndex(
                      (prev) =>
                        (prev - 1 + lightboxProject.photos.length) %
                        lightboxProject.photos.length
                    )
                  }
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-warm-ivory/40 hover:border-champagne-gold"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() =>
                    setLightboxIndex((prev) => (prev + 1) % lightboxProject.photos.length)
                  }
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-warm-ivory/40 hover:border-champagne-gold"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
