import { NextRequest, NextResponse } from "next/server";
import {
  canManageProjects,
  canViewProjectsModule,
  extractRequestIp,
  getPortalSessionContext,
  writeAuditLog,
} from "@/lib/portal-auth";
import { getPortalProjects } from "@/lib/projects-data";
import { createProjectSchema, normalizeProjectProgress } from "@/lib/project-schema";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";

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
  if (!canViewProjectsModule(ctx.role)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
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
  const progress = normalizeProjectProgress(d.status, d.progressPercent);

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
