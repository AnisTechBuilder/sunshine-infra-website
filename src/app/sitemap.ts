import type { MetadataRoute } from "next";
import { EXPERTISE_DISCIPLINES, PROJECTS } from "@content/site-content";
import { getSiteBaseUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteBaseUrl();
  const now = new Date();

  const staticPublicPaths = [
    "/",
    "/about",
    "/services",
    ...EXPERTISE_DISCIPLINES.map((discipline) => `/services/${discipline.slug}`),
    "/projects",
    ...PROJECTS.map((project) => `/projects/${project.slug}`),
    "/team",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/cookies",
    "/accessibility",
  ];

  return staticPublicPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: path === "/" || path === "/projects" ? "weekly" : "monthly",
    priority: path === "/" ? 1.0 : path === "/contact" || path === "/projects" ? 0.9 : 0.7,
  }));
}
