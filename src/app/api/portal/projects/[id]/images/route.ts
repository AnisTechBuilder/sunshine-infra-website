import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import {
  canManageProjects,
  extractRequestIp,
  getPortalSessionContext,
  writeAuditLog,
} from "@/lib/portal-auth";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(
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

  const { id: projectId } = await context.params;
  const admin = getSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Server storage unavailable." }, { status: 503 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  const caption = String(formData.get("caption") ?? "").trim().slice(0, 240);
  const isCover = String(formData.get("isCover") ?? "false") === "true";

  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "Image file is required." }, { status: 400 });
  }
  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { ok: false, error: "Only JPG, PNG, and WebP images are accepted." },
      { status: 400 }
    );
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { ok: false, error: "File exceeds the 10 MB upload limit." },
      { status: 400 }
    );
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer());
  let webpBuffer: Buffer;
  try {
    webpBuffer = await sharp(inputBuffer)
      .rotate()
      .resize({ width: 1920, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not process image file. Please upload a valid JPG, PNG, or WebP." },
      { status: 400 }
    );
  }

  const storagePath = `projects/${projectId}/${crypto.randomUUID()}.webp`;
  const { error: uploadError } = await admin.storage
    .from("project-photos")
    .upload(storagePath, webpBuffer, {
      contentType: "image/webp",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { ok: false, error: `Storage upload failed: ${uploadError.message}` },
      { status: 500 }
    );
  }

  if (isCover) {
    await admin
      .from("project_images")
      .update({ is_cover: false })
      .eq("project_id", projectId);
  }

  const { data: existingImgs } = await admin
    .from("project_images")
    .select("sort_order")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: false })
    .limit(1);

  const nextSort = ((existingImgs?.[0]?.sort_order as number | undefined) ?? -1) + 1;

  const { data: inserted, error: dbError } = await admin
    .from("project_images")
    .insert({
      project_id: projectId,
      storage_path: storagePath,
      caption,
      sort_order: nextSort,
      is_cover: isCover || nextSort === 0,
    })
    .select("id, storage_path, caption, sort_order, is_cover")
    .single();

  if (dbError || !inserted) {
    await admin.storage.from("project-photos").remove([storagePath]);
    return NextResponse.json(
      { ok: false, error: dbError?.message ?? "Failed to record image." },
      { status: 500 }
    );
  }

  const { data: signed } = await admin.storage
    .from("project-photos")
    .createSignedUrl(storagePath, 3600);

  await writeAuditLog({
    userId: ctx.userId,
    email: ctx.email,
    eventType: "project_image_uploaded",
    ipAddress: extractRequestIp(request),
    userAgent: request.headers.get("user-agent") ?? "",
    metadata: { projectId, imageId: inserted.id, storagePath },
  });

  return NextResponse.json(
    {
      ok: true,
      image: {
        id: inserted.id,
        url: signed?.signedUrl ?? "",
        caption: inserted.caption,
        sortOrder: inserted.sort_order,
        isCover: inserted.is_cover,
      },
    },
    { status: 201 }
  );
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

  const { id: projectId } = await context.params;
  const imageId = request.nextUrl.searchParams.get("imageId");
  if (!imageId) {
    return NextResponse.json({ ok: false, error: "imageId is required." }, { status: 400 });
  }

  const admin = getSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Server storage unavailable." }, { status: 503 });
  }

  const { data: img } = await admin
    .from("project_images")
    .select("storage_path")
    .eq("id", imageId)
    .eq("project_id", projectId)
    .maybeSingle();

  if (img?.storage_path && !img.storage_path.startsWith("/")) {
    await admin.storage.from("project-photos").remove([img.storage_path]);
  }

  await admin
    .from("project_images")
    .delete()
    .eq("id", imageId)
    .eq("project_id", projectId);

  await writeAuditLog({
    userId: ctx.userId,
    email: ctx.email,
    eventType: "project_image_deleted",
    ipAddress: extractRequestIp(request),
    userAgent: request.headers.get("user-agent") ?? "",
    metadata: { projectId, imageId },
  });

  return NextResponse.json({ ok: true });
}
