"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  PROJECT_CATEGORIES,
  PROJECT_SECTIONS,
  PROJECTS,
  type ProjectCategoryFilter,
} from "@content/site-content";

interface ProjectsGalleryProps {
  initialFilter?: ProjectCategoryFilter;
  compact?: boolean;
}

export function ProjectsGallery({
  initialFilter = "All",
  compact = false,
}: ProjectsGalleryProps) {
  const [activeFilter, setActiveFilter] = useState<ProjectCategoryFilter>(initialFilter);

  const filteredProjects =
    activeFilter === "All"
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === activeFilter);

  return (
    <div className="flex flex-col gap-10 md:gap-12">
      {/* Category Filters (sideways scroll on phones, wrapped on tablet/desktop) */}
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="flex flex-nowrap sm:flex-wrap items-center gap-3 overflow-x-auto whitespace-nowrap -mx-page-margin-mobile px-page-margin-mobile sm:mx-0 sm:px-0 border-b border-outline-variant pb-5"
      >
        {PROJECT_CATEGORIES.map((category) => {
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

      {/* Three Status Sections: Ongoing, Completed, Upcoming */}
      <div className={compact ? "grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8" : "flex flex-col gap-14 md:gap-16"}>
        {PROJECT_SECTIONS.map((section) => {
          const sectionProjects = filteredProjects.filter(
            (project) => project.status === section.status
          );

          if (compact) {
            return (
              <div
                key={section.status}
                className="bg-sand-linen/70 border-t-2 border-champagne-gold p-6 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-headline text-headline-md text-on-surface">
                      {section.title}
                    </h3>
                    <span className="px-2.5 py-1 border border-champagne-gold/70 font-label text-label-sm uppercase text-antique-gold">
                      {section.status}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                    {section.description}
                  </p>
                </div>

                {sectionProjects.length > 0 ? (
                  <div className="flex flex-col gap-4 border-t border-outline-variant pt-4">
                    {sectionProjects.slice(0, 2).map((project) => (
                      <Link
                        key={project.slug}
                        href={`/projects/${project.slug}`}
                        className="group flex flex-col gap-1"
                      >
                        <span className="font-label text-label-sm uppercase text-on-surface-variant">
                          {project.category}
                        </span>
                        <span className="font-headline text-headline-sm text-on-surface group-hover:text-antique-gold transition-colors">
                          {project.title}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="border-t border-outline-variant pt-4 font-body text-body-sm text-on-surface-variant">
                    {section.emptyMessage}
                  </p>
                )}
              </div>
            );
          }

          return (
            <section
              key={section.status}
              aria-labelledby={`projects-status-${section.status.toLowerCase()}`}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-outline-variant pb-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-3">
                    <h2
                      id={`projects-status-${section.status.toLowerCase()}`}
                      className="font-headline text-[clamp(1.375rem,2.8vw,2rem)] text-on-surface"
                    >
                      {section.title}
                    </h2>
                    <span className="px-2.5 py-0.5 border border-champagne-gold/70 font-label text-label-sm uppercase text-antique-gold">
                      {section.status}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant text-pretty max-w-2xl">
                    {section.description}
                  </p>
                </div>
                {sectionProjects.length > 0 && (
                  <span className="font-label text-label-sm uppercase text-on-surface-variant tabular-nums">
                    {sectionProjects.length}{" "}
                    {sectionProjects.length === 1 ? "Project" : "Projects"}
                  </span>
                )}
              </div>

              {sectionProjects.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                  {sectionProjects.map((project) => {
                    const coverPhoto = project.photos[0];
                    return (
                      <Link
                        key={project.slug}
                        href={`/projects/${project.slug}`}
                        className="group flex flex-col gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-antique-gold"
                      >
                        {coverPhoto && (
                          <div className="relative aspect-[4/3] w-full bg-surface-container-low border border-outline-variant overflow-hidden">
                            <Image
                              src={coverPhoto.src}
                              alt={coverPhoto.alt}
                              width={1200}
                              height={900}
                              loading="lazy"
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="w-full h-full object-cover transition-transform duration-hover-reveal ease-hover-reveal group-hover:scale-105"
                            />
                          </div>
                        )}

                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-label text-label-md uppercase text-antique-gold">
                              {project.category} · {project.status}
                            </p>
                            {project.location && (
                              <span className="font-body text-body-sm text-on-surface-variant">
                                {project.location}
                              </span>
                            )}
                          </div>
                          <h3 className="font-headline text-headline-sm text-on-surface group-hover:text-antique-gold transition-colors duration-state-change">
                            {project.title}
                          </h3>
                          <p className="font-body text-body-sm text-on-surface-variant line-clamp-2 text-pretty">
                            {project.shortDescription}
                          </p>
                          <span className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-on-surface group-hover:text-antique-gold pt-1">
                            View Project &amp; Photos{" "}
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-sand-linen/60 border border-outline-variant p-8 sm:p-10">
                  <p className="font-headline text-headline-sm text-on-surface mb-1">
                    {section.emptyMessage}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant max-w-xl text-pretty">
                    Verified project details and approved photographs for{" "}
                    {section.title.toLowerCase()} will appear here once published by SUNSHINE INFRA.
                  </p>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
