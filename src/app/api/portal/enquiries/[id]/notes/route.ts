import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  canManageEnquiries,
  extractRequestIp,
  getPortalSessionContext,
  writeAuditLog,
} from "@/lib/portal-auth";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";

const noteSchema = z.object({
  note: z.string().trim().min(1, "Note cannot be empty.").max(2000),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getPortalSessionContext();
  if (!ctx.configured) {
    return NextResponse.json({ ok: false, error: "Supabase not configured." }, { status: 503 });
  }
  if (!ctx.authenticated || !ctx.active || !ctx.role || !canManageEnquiries(ctx.role)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }
  if (ctx.requiresMfaChallenge || ctx.requiresMfaEnrollment) {
    return NextResponse.json({ ok: false, error: "MFA required." }, { status: 403 });
  }

  const { id: enquiryId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = noteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid note." },
      { status: 400 }
    );
  }

  const admin = getSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Server storage unavailable." }, { status: 503 });
  }

  const { data: inserted, error } = await admin
    .from("enquiry_notes")
    .insert({
      enquiry_id: enquiryId,
      author_id: ctx.userId,
      author_name: ctx.displayName ?? ctx.email ?? "Studio Staff",
      note: parsed.data.note,
    })
    .select("id, author_id, author_name, note, created_at")
    .single();

  if (error || !inserted) {
    return NextResponse.json(
      { ok: false, error: error?.message ?? "Failed to save note." },
      { status: 500 }
    );
  }

  await writeAuditLog({
    userId: ctx.userId,
    email: ctx.email,
    eventType: "enquiry_note_added",
    ipAddress: extractRequestIp(request),
    userAgent: request.headers.get("user-agent") ?? "",
    metadata: { enquiryId, noteId: inserted.id },
  });

  return NextResponse.json(
    {
      ok: true,
      note: {
        id: inserted.id,
        authorId: inserted.author_id,
        authorName: inserted.author_name,
        note: inserted.note,
        createdAt: inserted.created_at,
      },
    },
    { status: 201 }
  );
}
