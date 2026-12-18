"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { ProjectFilterCategory, ProjectStatus } from "@content/site-content";
import type { PublicProject } from "@/lib/projects-data";
import { PlaceholderBadge } from "@/components/placeholder-badge";

const CATEGORY_TABS: ProjectFilterCategory[] = [
  "All",
  "Residential",
  "Commercial",
  "Interior",
  "Civil",
];

const STATUS_TABS: Array<{ label: string; value: "all" | ProjectStatus }> = [
  { label: "All Statuses", value: "all" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Ongoing", value: "ongoing" },
  { label: "Completed", value: "completed" },
];

interface ProjectsGalleryProps {
  projects: PublicProject[];
  initialFilter?: ProjectFilterCategory;
  initialStatus?: "all" | ProjectStatus;
}

export function ProjectsGallery({
  projects,
  initialFilter = "All",
  initialStatus = "all",
}: ProjectsGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectFilterCategory>(initialFilter);
  const [activeStatus, setActiveStatus] = useState<"all" | ProjectStatus>(initialStatus);

  const visibleProjects = projects.filter((project) => {
    const catOk = activeCategory === "All" || project.filterCategory === activeCategory;
    const statusOk = activeStatus === "all" || project.status === activeStatus;
    return catOk && statusOk;
  });

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      {/* Category Filter Tabs (scroll horizontally on phones) */}
      <div className="flex flex-col gap-4 border-b border-outline-variant pb-5">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-nowrap sm:flex-wrap items-center gap-3 overflow-x-auto whitespace-nowrap -mx-page-margin-mobile px-page-margin-mobile sm:mx-0 sm:px-0"
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(tab)}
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

        {/* Status Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter projects by status"
          className="flex flex-nowrap sm:flex-wrap items-center gap-2.5 overflow-x-auto whitespace-nowrap -mx-page-margin-mobile px-page-margin-mobile sm:mx-0 sm:px-0"
        >
          {STATUS_TABS.map((tab) => {
            const isActive = activeStatus === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveStatus(tab.value)}
                className={`shrink-0 min-h-[40px] px-4 py-1.5 font-label text-label-sm uppercase border transition-colors duration-state-change ${
                  isActive
                    ? "bg-champagne-gold text-on-accent border-champagne-gold"
                    : "bg-sand-linen/50 text-on-surface-variant border-outline-variant hover:border-champagne-gold"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Project Grid */}
      {visibleProjects.length === 0 ? (
        <p className="font-body text-body-md text-on-surface-variant py-8">
          No published projects match the selected filters yet.
        </p>
      ) : (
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
                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 bg-matte-black/85 text-warm-ivory border border-champagne-gold/70 font-label text-label-sm uppercase">
                    {project.status}
                  </span>
                  {project.isSample && <PlaceholderBadge label="SAMPLE" tone="dark" />}
                </div>
              </div>

              <div className="flex flex-col gap-2">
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

                {project.status === "ongoing" && (
                  <div className="pt-1 flex flex-col gap-1">
                    <div className="flex items-center justify-between font-label text-label-sm uppercase text-antique-gold">
                      <span>Execution Progress</span>
                      <span className="tabular-nums">{project.progressPercent}%</span>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuenow={project.progressPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${project.title} execution progress`}
                      className="w-full h-1.5 bg-sand-linen overflow-hidden"
                    >
                      <div
                        className="h-full bg-champagne-gold"
                        style={{ width: `${project.progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
