import { z } from "zod";

export const PROJECT_UPLOAD_MAX_BYTES = 10 * 1024 * 1024; // 10 MB
export const PROJECT_UPLOAD_ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function slugifyProjectTitle(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isAllowedProjectImageMime(mimeType: string): boolean {
  return PROJECT_UPLOAD_ALLOWED_MIME.has(mimeType);
}

export function isAllowedProjectImageSize(sizeBytes: number): boolean {
  return sizeBytes > 0 && sizeBytes <= PROJECT_UPLOAD_MAX_BYTES;
}

export const createProjectSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters.").max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens."),
  category: z.enum(["residential", "commercial", "interior", "civil"]),
  status: z.enum(["upcoming", "ongoing", "completed"]).default("upcoming"),
  location: z.string().trim().max(180).optional().default(""),
  summary: z.string().trim().max(600).optional().default(""),
  description: z.string().trim().max(5000).optional().default(""),
  progressPercent: z.coerce.number().int().min(0).max(100).default(0),
  startDate: z.string().optional().nullable(),
  targetDate: z.string().optional().nullable(),
  completedDate: z.string().optional().nullable(),
  isPublished: z.boolean().default(false),
  isSample: z.boolean().default(false),
});

export const updateProjectSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  category: z.enum(["residential", "commercial", "interior", "civil"]).optional(),
  status: z.enum(["upcoming", "ongoing", "completed"]).optional(),
  location: z.string().trim().max(180).optional(),
  summary: z.string().trim().max(600).optional(),
  description: z.string().trim().max(5000).optional(),
  progressPercent: z.coerce.number().int().min(0).max(100).optional(),
  startDate: z.string().optional().nullable(),
  targetDate: z.string().optional().nullable(),
  completedDate: z.string().optional().nullable(),
  isPublished: z.boolean().optional(),
  isSample: z.boolean().optional(),
});

export function normalizeProjectProgress(
  status: "upcoming" | "ongoing" | "completed",
  progressPercent: number
): number {
  if (status === "completed") return 100;
  return Math.max(0, Math.min(100, Math.round(progressPercent)));
}
