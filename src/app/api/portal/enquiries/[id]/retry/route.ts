import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  canManageEnquiries,
  extractRequestIp,
  getPortalSessionContext,
  writeAuditLog,
} from "@/lib/portal-auth";
import { dispatchAndRecordEnquiryNotifications } from "@/lib/notifications";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";

const retrySchema = z.object({
  channel: z.enum(["email", "whatsapp"]),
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

  const parsed = retrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Specify channel: email or whatsapp." }, { status: 400 });
  }

  const admin = getSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Server storage unavailable." }, { status: 503 });
  }

  const { data: enquiry } = await admin
    .from("enquiries")
    .select(
      "id, reference, created_at, name, phone, mobile, whatsapp_number, email, service, project_type, location, budget_range, message, requirements"
    )
    .eq("id", enquiryId)
    .maybeSingle();

  if (!enquiry) {
    return NextResponse.json({ ok: false, error: "Enquiry not found." }, { status: 404 });
  }

  const outcomes = await dispatchAndRecordEnquiryNotifications(
    {
      id: enquiry.id,
      reference: enquiry.reference ?? enquiry.id,
      name: enquiry.name,
      mobile: enquiry.mobile ?? enquiry.phone ?? "",
      whatsappNumber: enquiry.whatsapp_number ?? enquiry.phone ?? "",
      email: enquiry.email ?? "",
      projectType: enquiry.project_type ?? enquiry.service ?? "",
      location: enquiry.location ?? "",
      budgetRange: enquiry.budget_range ?? "Not sure",
      requirements: enquiry.requirements ?? enquiry.message ?? "",
      createdAt: enquiry.created_at,
    },
    [parsed.data.channel]
  );

  await writeAuditLog({
    userId: ctx.userId,
    email: ctx.email,
    eventType: "notification_retried",
    ipAddress: extractRequestIp(request),
    userAgent: request.headers.get("user-agent") ?? "",
    metadata: { enquiryId, channel: parsed.data.channel, outcome: outcomes[0] ?? null },
  });

  return NextResponse.json({ ok: true, outcome: outcomes[0] });
}
