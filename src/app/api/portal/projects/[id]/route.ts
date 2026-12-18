import { NextRequest, NextResponse } from "next/server";
import {
  canManageProjects,
  extractRequestIp,
  getPortalSessionContext,
  writeAuditLog,
} from "@/lib/portal-auth";
import { updateProjectSchema } from "@/lib/project-schema";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getPortalSessionContext();
  if (!ctx.configured) {
    return NextResponse.json({ ok: false, error: "Supabase not configured." }, { status: 503 });
  }
  if (!ctx.authenticated || !ctx.active || !ctx.role || !canManageProjects(ctx.role)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }
  if (ctx.requiresMfaChallenge || ctx.requiresMfaEnrollment) {
    return NextResponse.json({ ok: false, error: "MFA verification required." }, { status: 403 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = updateProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid update data." },
      { status: 400 }
    );
  }

  const admin = getSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Server storage unavailable." }, { status: 503 });
  }

  const d = parsed.data;
  const patch: Record<string, unknown> = {};
  if (d.title !== undefined) patch.title = d.title;
  if (d.slug !== undefined) patch.slug = d.slug;
  if (d.category !== undefined) patch.category = d.category;
  if (d.status !== undefined) patch.status = d.status;
  if (d.location !== undefined) patch.location = d.location;
  if (d.summary !== undefined) patch.summary = d.summary;
  if (d.description !== undefined) patch.description = d.description;
  if (d.progressPercent !== undefined) patch.progress_percent = d.progressPercent;
  if (d.status === "completed") patch.progress_percent = 100;
  if (d.startDate !== undefined) patch.start_date = d.startDate || null;
  if (d.targetDate !== undefined) patch.target_date = d.targetDate || null;
  if (d.completedDate !== undefined) patch.completed_date = d.completedDate || null;
  if (d.isPublished !== undefined) patch.is_published = d.isPublished;
  if (d.isSample !== undefined) patch.is_sample = d.isSample;

  const { data: updated, error } = await admin
    .from("projects")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { ok: false, error: error?.message ?? "Failed to update project." },
      { status: error?.code === "23505" ? 409 : 500 }
    );
  }

  await writeAuditLog({
    userId: ctx.userId,
    email: ctx.email,
    eventType: "project_updated",
    ipAddress: extractRequestIp(request),
    userAgent: request.headers.get("user-agent") ?? "",
    metadata: { projectId: id, fields: Object.keys(patch) },
  });

  return NextResponse.json({ ok: true, project: updated });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getPortalSessionContext();
  if (!ctx.configured) {
    return NextResponse.json({ ok: false, error: "Supabase not configured." }, { status: 503 });
  }
  if (!ctx.authenticated || !ctx.active || !ctx.role || !canManageProjects(ctx.role)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }
  if (ctx.requiresMfaChallenge || ctx.requiresMfaEnrollment) {
    return NextResponse.json({ ok: false, error: "MFA verification required." }, { status: 403 });
  }

  const { id } = await context.params;
  const admin = getSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Server storage unavailable." }, { status: 503 });
  }

  // Delete project's photos from private Supabase Storage bucket before deleting row
  const { data: imgs } = await admin
    .from("project_images")
    .select("storage_path")
    .eq("project_id", id);

  const storagePaths = (imgs ?? [])
    .map((img) => img.storage_path)
    .filter((p) => typeof p === "string" && !p.startsWith("/") && !p.startsWith("http"));

  if (storagePaths.length > 0) {
    await admin.storage.from("project-photos").remove(storagePaths);
  }

  const { error } = await admin.from("projects").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  await writeAuditLog({
    userId: ctx.userId,
    email: ctx.email,
    eventType: "project_deleted",
    ipAddress: extractRequestIp(request),
    userAgent: request.headers.get("user-agent") ?? "",
    metadata: { projectId: id, removedImagesCount: storagePaths.length },
  });

  return NextResponse.json({ ok: true });
}
