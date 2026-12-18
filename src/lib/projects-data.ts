import "server-only";
import {
  PROJECTS,
  type ProjectCategorySlug,
  type ProjectFilterCategory,
  type ProjectStatus,
  type ServiceCategory,
} from "@content/site-content";
import { getSupabaseAdminClient } from "@/lib/supabase-server";
import type { PortalSessionContext } from "@/lib/portal-auth";

export interface PublicProjectImage {
  id: string;
  url: string;
  caption: string;
  isCover: boolean;
  sortOrder: number;
}

export interface PublicProject {
  id: string;
  slug: string;
  title: string;
  category: ServiceCategory;
  categorySlug: ProjectCategorySlug;
  filterCategory: Exclude<ProjectFilterCategory, "All">;
  status: ProjectStatus;
  progressPercent: number;
  location: string;
  summary: string;
  description: string[];
  scope: string[];
  materials: string[];
  year: string;
  area: string;
  startDate: string | null;
  targetDate: string | null;
  completedDate: string | null;
  coverImage: string;
  coverImageAlt: string;
  gallery: PublicProjectImage[];
  isSample: boolean;
  featuredOnHome: boolean;
}

const CATEGORY_META: Record<
  ProjectCategorySlug,
  { category: ServiceCategory; filterCategory: Exclude<ProjectFilterCategory, "All"> }
> = {
  residential: { category: "Residential", filterCategory: "Residential" },
  commercial: { category: "Commercial", filterCategory: "Commercial" },
  interior: { category: "Interior Design", filterCategory: "Interior" },
  civil: { category: "Civil Construction", filterCategory: "Civil" },
};

function mapFallbackProjects(): PublicProject[] {
  return PROJECTS.map((p, index) => ({
    id: `sample-${index + 1}`,
    slug: p.slug,
    title: p.title,
    category: p.category,
    categorySlug: p.categorySlug,
    filterCategory: p.filterCategory,
    status: p.status,
    progressPercent: p.progressPercent,
    location: p.location,
    summary: p.summary,
    description: p.description,
    scope: p.scope,
    materials: p.materials,
    year: p.year,
    area: p.area,
    startDate: p.startDate ?? null,
    targetDate: p.targetDate ?? null,
    completedDate: p.completedDate ?? null,
    coverImage: p.coverImage,
    coverImageAlt: p.coverImageAlt,
    gallery: p.gallery.map((g, gIdx) => ({
      id: `sample-${index + 1}-img-${gIdx + 1}`,
      url: g.src,
      caption: g.caption,
      isCover: gIdx === 0,
      sortOrder: gIdx,
    })),
    isSample: p.isPlaceholder,
    featuredOnHome: p.featuredOnHome,
  }));
}

async function resolveStorageUrl(storagePath: string): Promise<string> {
  if (storagePath.startsWith("/") || storagePath.startsWith("http")) {
    return storagePath;
  }
  const admin = getSupabaseAdminClient();
  if (!admin) return "/images/project-courtyard-villa.jpg";

  const { data } = await admin.storage
    .from("project-photos")
    .createSignedUrl(storagePath, 3600);
  return data?.signedUrl ?? "/images/project-courtyard-villa.jpg";
}

function getFallbackCoverForCategory(cat: ProjectCategorySlug): string {
  switch (cat) {
    case "residential":
      return "/images/project-courtyard-villa.jpg";
    case "interior":
      return "/images/project-atelier-interiors.jpg";
    case "commercial":
      return "/images/project-atrium-pavilion.jpg";
    case "civil":
      return "/images/project-limestone-terrace.jpg";
  }
}

export async function getPublicProjects(): Promise<PublicProject[]> {
  const admin = getSupabaseAdminClient();
  if (!admin) {
    return mapFallbackProjects();
  }

  try {
    const { data: rows, error } = await admin
      .from("projects")
      .select(
        "id, title, slug, category, status, location, summary, description, scope, materials, year, area, progress_percent, start_date, target_date, completed_date, is_published, is_sample, featured_on_home, project_images(id, storage_path, caption, sort_order, is_cover)"
      )
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (error || !rows || rows.length === 0) {
      return mapFallbackProjects();
    }

    const fallbackList = mapFallbackProjects();

    return await Promise.all(
      rows.map(async (row) => {
        const catSlug = (row.category as ProjectCategorySlug) ?? "residential";
        const catInfo = CATEGORY_META[catSlug] ?? CATEGORY_META.residential;
        const rawImages = (
          (row.project_images as Array<{
            id: string;
            storage_path: string;
            caption: string;
            sort_order: number;
            is_cover: boolean;
          }>) ?? []
        ).sort((a, b) => a.sort_order - b.sort_order);

        const resolvedGallery: PublicProjectImage[] = await Promise.all(
          rawImages.map(async (img) => ({
            id: img.id,
            url: await resolveStorageUrl(img.storage_path),
            caption: img.caption,
            isCover: img.is_cover,
            sortOrder: img.sort_order,
          }))
        );

        const matchingSample = fallbackList.find((s) => s.slug === row.slug);
        const coverFromDb =
          resolvedGallery.find((img) => img.isCover)?.url ?? resolvedGallery[0]?.url;
        const coverImage =
          coverFromDb ?? matchingSample?.coverImage ?? getFallbackCoverForCategory(catSlug);

        const finalGallery =
          resolvedGallery.length > 0
            ? resolvedGallery
            : matchingSample?.gallery ?? [
                {
                  id: `${row.id}-fallback`,
                  url: coverImage,
                  caption: row.title,
                  isCover: true,
                  sortOrder: 0,
                },
              ];

        const descText = typeof row.description === "string" ? row.description.trim() : "";
        const descriptionParagraphs = descText
          ? descText.split(/\n+/).filter(Boolean)
          : matchingSample?.description ?? [];

        return {
          id: row.id,
          slug: row.slug,
          title: row.title,
          category: catInfo.category,
          categorySlug: catSlug,
          filterCategory: catInfo.filterCategory,
          status: row.status as ProjectStatus,
          progressPercent: Number(row.progress_percent ?? 0),
          location: row.location || "Location Placeholder",
          summary: row.summary || matchingSample?.summary || "",
          description: descriptionParagraphs,
          scope: Array.isArray(row.scope) ? row.scope : [],
          materials: Array.isArray(row.materials) ? row.materials : [],
          year: row.year || "Sample",
          area: row.area || "",
          startDate: row.start_date ?? null,
          targetDate: row.target_date ?? null,
          completedDate: row.completed_date ?? null,
          coverImage,
          coverImageAlt: `${row.title} (${catInfo.category})`,
          gallery: finalGallery,
          isSample: Boolean(row.is_sample),
          featuredOnHome: Boolean(row.featured_on_home),
        };
      })
    );
  } catch {
    return mapFallbackProjects();
  }
}

export async function getPublicProjectBySlug(slug: string): Promise<PublicProject | null> {
  const all = await getPublicProjects();
  return all.find((p) => p.slug === slug) ?? null;
}

export interface PortalProjectRecord {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategorySlug;
  status: ProjectStatus;
  location: string;
  summary: string;
  description: string;
  progressPercent: number;
  startDate: string | null;
  targetDate: string | null;
  completedDate: string | null;
  clientId: string | null;
  isPublished: boolean;
  isSample: boolean;
  images: PublicProjectImage[];
  createdAt: string;
  updatedAt: string;
}

export interface PortalDashboardData {
  dbConfigured: boolean;
  counts: {
    total: number;
    ongoing: number;
    completed: number;
    upcoming: number;
    unreadEnquiries: number;
  };
  ongoingProjects: {
    id: string;
    title: string;
    slug: string;
    category: ProjectCategorySlug;
    location: string;
    progressPercent: number;
    targetDate: string | null;
  }[];
  recentEnquiries: {
    id: string;
    createdAt: string;
    name: string;
    phone: string;
    service: string;
    status: string;
    isRead: boolean;
  }[];
}

export async function getPortalDashboardData(
  context: PortalSessionContext
): Promise<PortalDashboardData> {
  const admin = getSupabaseAdminClient();
  if (!admin || !context.authenticated || !context.role || !context.active) {
    return {
      dbConfigured: Boolean(admin),
      counts: { total: 0, ongoing: 0, completed: 0, upcoming: 0, unreadEnquiries: 0 },
      ongoingProjects: [],
      recentEnquiries: [],
    };
  }

  let projectsQuery = admin
    .from("projects")
    .select("id, title, slug, category, status, location, progress_percent, target_date")
    .order("updated_at", { ascending: false });

  if (context.role === "client" && context.userId) {
    projectsQuery = projectsQuery.eq("client_id", context.userId);
  }

  const { data: projectRows } = await projectsQuery;
  const rows = projectRows ?? [];

  const counts = {
    total: rows.length,
    ongoing: rows.filter((p) => p.status === "ongoing").length,
    completed: rows.filter((p) => p.status === "completed").length,
    upcoming: rows.filter((p) => p.status === "upcoming").length,
    unreadEnquiries: 0,
  };

  const ongoingProjects = rows
    .filter((p) => p.status === "ongoing")
    .map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      category: p.category as ProjectCategorySlug,
      location: p.location,
      progressPercent: Number(p.progress_percent ?? 0),
      targetDate: p.target_date ?? null,
    }));

  let recentEnquiries: PortalDashboardData["recentEnquiries"] = [];

  if (context.roleDef?.isAdmin) {
    const [{ count: unreadCount }, { data: enquiryRows }] = await Promise.all([
      admin
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .eq("is_read", false),
      admin
        .from("enquiries")
        .select("id, created_at, name, phone, service, status, is_read")
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

    counts.unreadEnquiries = unreadCount ?? 0;
    recentEnquiries = (enquiryRows ?? []).map((e) => ({
      id: e.id,
      createdAt: e.created_at,
      name: e.name,
      phone: e.phone,
      service: e.service,
      status: e.status,
      isRead: Boolean(e.is_read),
    }));
  }

  return {
    dbConfigured: true,
    counts,
    ongoingProjects,
    recentEnquiries,
  };
}

export async function getPortalProjects(
  context: PortalSessionContext
): Promise<PortalProjectRecord[]> {
  const admin = getSupabaseAdminClient();
  if (!admin || !context.authenticated || !context.role || !context.active) {
    return [];
  }

  let query = admin
    .from("projects")
    .select(
      "id, title, slug, category, status, location, summary, description, progress_percent, start_date, target_date, completed_date, client_id, is_published, is_sample, created_at, updated_at, project_images(id, storage_path, caption, sort_order, is_cover)"
    )
    .order("created_at", { ascending: false });

  if (context.role === "client" && context.userId) {
    query = query.eq("client_id", context.userId);
  }

  const { data: rows } = await query;
  if (!rows) return [];

  return Promise.all(
    rows.map(async (row) => {
      const rawImgs = (
        (row.project_images as Array<{
          id: string;
          storage_path: string;
          caption: string;
          sort_order: number;
          is_cover: boolean;
        }>) ?? []
      ).sort((a, b) => a.sort_order - b.sort_order);

      const images: PublicProjectImage[] = await Promise.all(
        rawImgs.map(async (img) => ({
          id: img.id,
          url: await resolveStorageUrl(img.storage_path),
          caption: img.caption,
          isCover: img.is_cover,
          sortOrder: img.sort_order,
        }))
      );

      return {
        id: row.id,
        title: row.title,
        slug: row.slug,
        category: row.category as ProjectCategorySlug,
        status: row.status as ProjectStatus,
        location: row.location ?? "",
        summary: row.summary ?? "",
        description: row.description ?? "",
        progressPercent: Number(row.progress_percent ?? 0),
        startDate: row.start_date ?? null,
        targetDate: row.target_date ?? null,
        completedDate: row.completed_date ?? null,
        clientId: row.client_id ?? null,
        isPublished: Boolean(row.is_published),
        isSample: Boolean(row.is_sample),
        images,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    })
  );
}
