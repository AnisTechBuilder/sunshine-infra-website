import type { MetadataRoute } from "next";
import { EXPERTISE_DISCIPLINES, PROJECTS } from "@content/site-content";

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL && process.env.NEXT_PUBLIC_SITE_URL.trim() !== ""
    ? process.env.NEXT_PUBLIC_SITE_URL.trim().replace(/\/+$/, "")
    : "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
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
