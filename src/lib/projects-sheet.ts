import localProjectsData from "@/data/projects.json";
import { resolveProjectPhotoUrl } from "@/lib/drive-image";

export type SheetProjectCategory = "Residential" | "Commercial";
export type SheetProjectStatus = "Ongoing" | "Completed" | "Upcoming" | "";

export interface SheetProjectPhoto {
  rawUrl: string;
  src: string;
  alt: string;
}

export interface SheetProject {
  slug: string;
  title: string;
  category: SheetProjectCategory;
  location: string;
  status: SheetProjectStatus;
  year: string;
  description: string;
  photos: SheetProjectPhoto[];
}

export interface SheetFetchResult {
  status: "ok" | "unconfigured" | "error";
  projects: SheetProject[];
}

const PHOTO_COLUMNS = ["photo_1", "photo_2", "photo_3", "photo_4", "photo_5"] as const;

function slugify(value: string, index: number): string {
  const base = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base ? `${base}-${index + 1}` : `project-${index + 1}`;
}

function normalizeCategory(raw: string): SheetProjectCategory | null {
  const normalized = raw.trim().toLowerCase();
  if (normalized === "residential") return "Residential";
  if (normalized === "commercial") return "Commercial";
  return null;
}

function normalizeStatus(raw: string): SheetProjectStatus {
  const normalized = raw.trim().toLowerCase();
  if (normalized === "ongoing") return "Ongoing";
  if (normalized === "completed") return "Completed";
  if (normalized === "upcoming") return "Upcoming";
  return "";
}

function getLocalFallbackProjects(): SheetProject[] {
  return (localProjectsData as Array<{
    slug?: string;
    title: string;
    category: string;
    location?: string;
    status?: string;
    year?: string;
    description?: string;
    photos?: Array<{ src: string; alt?: string }>;
  }>)
    .map((item, idx) => {
      const category = normalizeCategory(item.category);
      if (!item.title || !category) return null;
      const location = (item.location ?? "").trim();
      const photos: SheetProjectPhoto[] = (item.photos ?? []).map((p, photoIdx) => ({
        rawUrl: p.src,
        src: resolveProjectPhotoUrl(p.src),
        alt: p.alt ?? `${item.title}${location ? ` in ${location}` : ""} — view ${photoIdx + 1}`,
      }));

      return {
        slug: item.slug ?? slugify(item.title, idx),
        title: item.title,
        category,
        location,
        status: normalizeStatus(item.status ?? ""),
        year: (item.year ?? "").trim(),
        description: (item.description ?? "").trim(),
        photos,
      };
    })
    .filter((entry): entry is SheetProject => entry !== null);
}

/**
 * RFC-4180 CSV parser handling quoted fields, escaped quotes (""), and CRLF/LF newlines.
 */
export function parseCsv(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  const text = csvText.replace(/^\uFEFF/, "");

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          currentField += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentField);
      currentField = "";
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") i++;
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
    } else if (ch === "\n") {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell.trim() !== ""));
}

export function mapCsvToProjects(csvText: string): SheetProject[] {
  const rows = parseCsv(csvText);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const indexOf = (col: string) => headers.indexOf(col);

  const titleIdx = indexOf("title");
  const categoryIdx = indexOf("category");
  if (titleIdx === -1 || categoryIdx === -1) {
    throw new Error("CSV missing required title or category column.");
  }

  const locationIdx = indexOf("location");
  const statusIdx = indexOf("status");
  const yearIdx = indexOf("year");
  const descriptionIdx = indexOf("description");

  const projects: SheetProject[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const title = (row[titleIdx] ?? "").trim();
    const category = normalizeCategory(row[categoryIdx] ?? "");
    if (!title || !category) continue;

    const location = locationIdx >= 0 ? (row[locationIdx] ?? "").trim() : "";
    const status = statusIdx >= 0 ? normalizeStatus(row[statusIdx] ?? "") : "";
    const year = yearIdx >= 0 ? (row[yearIdx] ?? "").trim() : "";
    const description = descriptionIdx >= 0 ? (row[descriptionIdx] ?? "").trim() : "";

    const photos: SheetProjectPhoto[] = [];
    for (let p = 0; p < PHOTO_COLUMNS.length; p++) {
      const colIdx = indexOf(PHOTO_COLUMNS[p]);
      if (colIdx === -1) continue;
      const rawUrl = (row[colIdx] ?? "").trim();
      if (!rawUrl) continue;
      const src = resolveProjectPhotoUrl(rawUrl);
      if (!src) continue;
      const locationPart = location ? ` in ${location}` : "";
      photos.push({
        rawUrl,
        src,
        alt: `${title}${locationPart} — view ${photos.length + 1}`,
      });
    }

    projects.push({
      slug: slugify(title, projects.length),
      title,
      category,
      location,
      status,
      year,
      description,
      photos,
    });
  }

  return projects;
}

/**
 * Fetches and caches the published Google Sheet CSV for 10 minutes (`revalidate: 600`)
 * when `PROJECTS_SHEET_CSV_URL` is configured, or falls back cleanly to `src/data/projects.json`.
 */
export async function getProjectsFromSheet(): Promise<SheetFetchResult> {
  const csvUrl =
    process.env.PROJECTS_SHEET_CSV_URL?.trim() ||
    process.env.NEXT_PUBLIC_PROJECTS_SHEET_CSV_URL?.trim() ||
    "";

  if (!csvUrl) {
    return { status: "ok", projects: getLocalFallbackProjects() };
  }

  try {
    const response = await fetch(csvUrl, {
      next: { revalidate: 600 },
      headers: {
        Accept: "text/csv,text/plain;q=0.9,*/*;q=0.8",
      },
    });

    if (!response.ok) {
      return { status: "error", projects: [] };
    }

    const csvText = await response.text();
    const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
    if (contentType.includes("text/html") || csvText.trimStart().startsWith("<!DOCTYPE")) {
      return { status: "error", projects: [] };
    }

    const projects = mapCsvToProjects(csvText);
    return { status: "ok", projects };
  } catch {
    return { status: "error", projects: [] };
  }
}
