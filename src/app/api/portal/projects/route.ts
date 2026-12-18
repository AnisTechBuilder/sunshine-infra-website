import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  canManageProjects,
  extractRequestIp,
  getPortalSessionContext,
  writeAuditLog,
} from "@/lib/portal-auth";
import { getPortalProjects } from "@/lib/projects-data";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";

const createProjectSchema = z.object({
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

export async function GET() {
  const ctx = await getPortalSessionContext();
  if (!ctx.configured) {
    return NextResponse.json(
      { ok: false, error: "Supabase is not configured." },
      { status: 503 }
    );
  }
  if (!ctx.authenticated || !ctx.active || !ctx.role) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (ctx.requiresMfaChallenge || ctx.requiresMfaEnrollment) {
    return NextResponse.json({ ok: false, error: "MFA verification required." }, { status: 403 });
  }

  const projects = await getPortalProjects(ctx);
  return NextResponse.json({ ok: true, projects });
}

export async function POST(request: NextRequest) {
  const ctx = await getPortalSessionContext();
  if (!ctx.configured) {
    return NextResponse.json(
      { ok: false, error: "Supabase is not configured." },
      { status: 503 }
    );
  }
  if (!ctx.authenticated || !ctx.active || !ctx.role || !canManageProjects(ctx.role)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }
  if (ctx.requiresMfaChallenge || ctx.requiresMfaEnrollment) {
    return NextResponse.json({ ok: false, error: "MFA verification required." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid project data." },
      { status: 400 }
    );
  }

  const admin = getSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "Server storage unavailable." },
      { status: 503 }
    );
  }

  const d = parsed.data;
  const progress = d.status === "completed" ? 100 : d.progressPercent;

  const { data: created, error } = await admin
    .from("projects")
    .insert({
      title: d.title,
      slug: d.slug,
      category: d.category,
      status: d.status,
      location: d.location,
      summary: d.summary,
      description: d.description,
      progress_percent: progress,
      start_date: d.startDate || null,
      target_date: d.targetDate || null,
      completed_date: d.status === "completed" ? d.completedDate || new Date().toISOString().slice(0, 10) : d.completedDate || null,
      is_published: d.isPublished,
      is_sample: d.isSample,
    })
    .select("*")
    .single();

  if (error || !created) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error?.code === "23505"
            ? "A project with that URL slug already exists."
            : error?.message ?? "Failed to create project.",
      },
      { status: error?.code === "23505" ? 409 : 500 }
    );
  }

  await writeAuditLog({
    userId: ctx.userId,
    email: ctx.email,
    eventType: "project_created",
    ipAddress: extractRequestIp(request),
    userAgent: request.headers.get("user-agent") ?? "",
    metadata: { projectId: created.id, slug: created.slug },
  });

  return NextResponse.json({ ok: true, project: created }, { status: 201 });
}
