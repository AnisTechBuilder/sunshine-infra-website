"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  PROJECTS,
  type ProjectFilterCategory,
} from "@content/site-content";
import { PlaceholderBadge } from "@/components/placeholder-badge";

const FILTER_TABS: ProjectFilterCategory[] = [
  "All",
  "Residential",
  "Commercial",
  "Interior",
  "Civil",
];

interface ProjectsGalleryProps {
  initialFilter?: ProjectFilterCategory;
}

export function ProjectsGallery({ initialFilter = "All" }: ProjectsGalleryProps) {
  const [activeFilter, setActiveFilter] = useState<ProjectFilterCategory>(initialFilter);

  const visibleProjects =
    activeFilter === "All"
      ? PROJECTS
      : PROJECTS.filter((project) => project.filterCategory === activeFilter);

  return (
    <div className="flex flex-col gap-10 md:gap-12">
      {/* Horizontal scrolling filter tabs on mobile, wrapped on tablet/desktop */}
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="flex flex-nowrap sm:flex-wrap items-center gap-3 overflow-x-auto whitespace-nowrap -mx-page-margin-mobile px-page-margin-mobile sm:mx-0 sm:px-0 border-b border-outline-variant pb-5"
      >
        {FILTER_TABS.map((tab) => {
          const isActive = activeFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveFilter(tab)}
              className={`shrink-0 min-h-[44px] px-5 py-2.5 font-label text-label-md uppercase border transition-colors duration-state-change ${
                isActive
                  ? "bg-matte-black text-warm-ivory border-matte-black"
                  : "bg-transparent text-on-surface border-outline-variant hover:border-champagne-gold"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Project Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 md:gap-y-14">
        {visibleProjects.map((project) => (
          <Link
            key={project.slug}
            href={`/projects/${project.slug}`}
            className="group flex flex-col gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-antique-gold"
          >
            <div className="relative aspect-[4/3] w-full bg-surface-container-low border border-outline-variant overflow-hidden">
              <Image
                src={project.coverImage}
                alt={project.coverImageAlt}
                width={1200}
                height={900}
                loading="lazy"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="w-full h-full object-cover transition-transform duration-hover-reveal ease-hover-reveal group-hover:scale-105"
              />
              {project.isPlaceholder && (
                <div className="absolute top-3 left-3">
                  <PlaceholderBadge label="SAMPLE PROJECT" tone="dark" />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-label text-label-md uppercase text-on-surface-variant">
                  {project.category} · {project.status}
                </p>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {project.location}
                </span>
              </div>
              <h3 className="font-headline text-headline-sm text-on-surface group-hover:text-antique-gold transition-colors duration-state-change">
                {project.title}
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant line-clamp-2 text-pretty">
                {project.summary}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
