import { describe, expect, it } from "vitest";
import {
  createProjectSchema,
  isAllowedProjectImageMime,
  isAllowedProjectImageSize,
  normalizeProjectProgress,
  PROJECT_UPLOAD_MAX_BYTES,
  slugifyProjectTitle,
  updateProjectSchema,
} from "@/lib/project-schema";

describe("Project schema & validation", () => {
  it("slugifies titles cleanly", () => {
    expect(slugifyProjectTitle("Atrium Studio Pavilion!")).toBe("atrium-studio-pavilion");
    expect(slugifyProjectTitle("  100ft Road Office  ")).toBe("100ft-road-office");
  });

  it("validates createProjectSchema and forces valid slugs", () => {
    const valid = createProjectSchema.safeParse({
      title: "Courtyard Villa",
      slug: "courtyard-villa",
      category: "residential",
      status: "ongoing",
      location: "Sangli",
      progressPercent: 45,
      isPublished: true,
      isSample: false,
    });
    expect(valid.success).toBe(true);

    const badSlug = createProjectSchema.safeParse({
      title: "Courtyard Villa",
      slug: "Invalid Slug!",
      category: "residential",
    });
    expect(badSlug.success).toBe(false);
  });

  it("enforces 100% progress when status is completed", () => {
    expect(normalizeProjectProgress("completed", 60)).toBe(100);
    expect(normalizeProjectProgress("ongoing", 60)).toBe(60);
    expect(normalizeProjectProgress("upcoming", 150)).toBe(100);
  });

  it("rejects out-of-range progress in updateProjectSchema", () => {
    expect(updateProjectSchema.safeParse({ progressPercent: -5 }).success).toBe(false);
    expect(updateProjectSchema.safeParse({ progressPercent: 105 }).success).toBe(false);
    expect(updateProjectSchema.safeParse({ progressPercent: 75 }).success).toBe(true);
  });

  it("validates image MIME types and 10 MB upload limit", () => {
    expect(isAllowedProjectImageMime("image/jpeg")).toBe(true);
    expect(isAllowedProjectImageMime("image/png")).toBe(true);
    expect(isAllowedProjectImageMime("image/webp")).toBe(true);
    expect(isAllowedProjectImageMime("image/svg+xml")).toBe(false);

    expect(isAllowedProjectImageSize(1024)).toBe(true);
    expect(isAllowedProjectImageSize(PROJECT_UPLOAD_MAX_BYTES)).toBe(true);
    expect(isAllowedProjectImageSize(PROJECT_UPLOAD_MAX_BYTES + 1)).toBe(false);
    expect(isAllowedProjectImageSize(0)).toBe(false);
  });
});
