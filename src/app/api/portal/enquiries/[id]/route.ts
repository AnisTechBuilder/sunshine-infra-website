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

const patchEnquirySchema = z.object({
  status: z
    .enum(["new", "contacted", "follow_up", "quotation_sent", "converted", "closed"])
    .optional(),
  priority: z.enum(["normal", "high"]).optional(),
  assignedTo: z.string().uuid().nullable().optional(),
  nextFollowUpAt: z.string().nullable().optional(),
  isRead: z.boolean().optional(),
  markContacted: z.boolean().optional(),
});

export async function PATCH(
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

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = patchEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid update." },
      { status: 400 }
    );
  }

  const admin = getSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Server storage unavailable." }, { status: 503 });
  }

  const d = parsed.data;
  const patch: Record<string, unknown> = {};

  if (d.status !== undefined) patch.status = d.status;
  if (d.priority !== undefined) patch.priority = d.priority;
  if (d.assignedTo !== undefined) patch.assigned_to = d.assignedTo;
  if (d.nextFollowUpAt !== undefined) {
    patch.next_follow_up_at = d.nextFollowUpAt ? new Date(d.nextFollowUpAt).toISOString() : null;
  }
  if (d.isRead !== undefined) patch.is_read = d.isRead;

  if (d.markContacted) {
    patch.last_contacted_at = new Date().toISOString();
    patch.is_read = true;
    if (!d.status) {
      const { data: current } = await admin
        .from("enquiries")
        .select("status")
        .eq("id", id)
        .maybeSingle();
      if (!current || current.status === "new") {
        patch.status = "contacted";
      }
    }
  }

  const { data: updated, error } = await admin
    .from("enquiries")
    .update(patch)
    .eq("id", id)
    .select("id, status, priority, assigned_to, next_follow_up_at, last_contacted_at, is_read")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { ok: false, error: error?.message ?? "Failed to update enquiry." },
      { status: 500 }
    );
  }

  await writeAuditLog({
    userId: ctx.userId,
    email: ctx.email,
    eventType: d.assignedTo !== undefined ? "enquiry_assigned" : "enquiry_updated",
    ipAddress: extractRequestIp(request),
    userAgent: request.headers.get("user-agent") ?? "",
    metadata: { enquiryId: id, fields: Object.keys(patch) },
  });

  return NextResponse.json({ ok: true, enquiry: updated });
}
