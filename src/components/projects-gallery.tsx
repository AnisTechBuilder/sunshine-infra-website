"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  PROJECTS,
  type ProjectFilterCategory,
  type ProjectStatus,
} from "@content/site-content";
import { PlaceholderBadge } from "@/components/placeholder-badge";

const FILTER_TABS: ProjectFilterCategory[] = [
  "All",
  "Residential",
  "Commercial",
  "Interior",
  "Civil",
];

const STATUS_STYLES: Record<ProjectStatus, string> = {
  Completed: "bg-matte-black text-warm-ivory border-matte-black",
  Ongoing: "bg-champagne-gold text-on-accent border-champagne-gold",
  Concept: "bg-warm-ivory text-on-surface border-outline-variant",
};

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
    <div className="flex flex-col gap-12">
      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="flex flex-wrap items-center gap-3 border-b border-outline-variant pb-6"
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
              className={`px-5 py-2.5 font-label text-label-md uppercase border transition-colors duration-state-change ${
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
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
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-hover-reveal ease-hover-reveal group-hover:scale-105"
              />
              <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                <span
                  className={`px-2.5 py-1 border font-label text-label-sm uppercase ${
                    STATUS_STYLES[project.status]
                  }`}
                >
                  {project.status}
                </span>
                {project.isPlaceholder && <PlaceholderBadge label="Placeholder" tone="dark" />}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-label text-label-md uppercase text-on-surface-variant">
                  {project.category}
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
