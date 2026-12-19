import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { enquiryApiSchema, extractFieldErrors } from "@/lib/enquiry-schema";
import {
  dispatchAndRecordEnquiryNotifications,
  type ChannelDeliveryStatus,
} from "@/lib/notifications";
import { checkEnquiryRateLimit } from "@/lib/rate-limit";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local-client";
}

function hashIp(ip: string): string {
  return crypto.createHash("sha256").update(ip).digest("hex");
}

export async function handleEnquirySubmission(request: NextRequest) {
  const clientIp = getClientIp(request);
  const rateLimit = checkEnquiryRateLimit(clientIp);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        error:
          "Too many enquiry submissions from this connection. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_JSON",
        error: "Invalid request payload.",
      },
      { status: 400 }
    );
  }

  // Reject honeypot bot submissions silently (no DB write, no notifications, no PII logged)
  if (
    rawBody &&
    typeof rawBody === "object" &&
    "hp_reference" in rawBody &&
    typeof (rawBody as { hp_reference?: unknown }).hp_reference === "string" &&
    (rawBody as { hp_reference: string }).hp_reference.trim().length > 0
  ) {
    return NextResponse.json(
      {
        ok: true,
        enquiryId: "accepted",
        reference: "SI-RECEIVED",
        status: "new",
      },
      { status: 200 }
    );
  }

  const parsed = enquiryApiSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Please review the highlighted fields and try again.",
        fieldErrors: extractFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json(
      {
        ok: false,
        saved: false,
        code: "SUPABASE_NOT_CONFIGURED",
        error:
          "Database storage is not configured yet, so your enquiry could not be saved automatically. Please use the WhatsApp or phone buttons below.",
      },
      { status: 503 }
    );
  }

  const data = parsed.data;
  const nowIso = new Date().toISOString();
  const effectiveWhatsApp = data.whatsappNumber || data.phone;

  // 1. Save the enquiry row to Supabase FIRST with initial channel statuses
  const { data: enquiry, error: enquiryError } = await supabase
    .from("enquiries")
    .insert({
      name: data.name,
      phone: data.phone,
      mobile: data.phone,
      whatsapp_number: effectiveWhatsApp,
      email: data.email === "" ? null : data.email,
      service: data.service,
      project_type: data.service,
      location: data.location,
      budget_range: data.budgetRange,
      message: data.message,
      requirements: data.message,
      source_page: data.sourcePage,
      email_status: "not_configured",
      whatsapp_status: "not_configured",
      consent_given: data.consent,
      consent_at: nowIso,
      ip_address: hashIp(clientIp),
      status: "new",
      priority: "normal",
      is_read: false,
      assigned_to: null,
      source: "website",
    })
    .select("id, reference, created_at, status")
    .single();

  if (enquiryError || !enquiry) {
    console.error("[enquiry:insert_failed]", enquiryError?.code ?? "unknown");
    return NextResponse.json(
      {
        ok: false,
        saved: false,
        code: "DATABASE_ERROR",
        error:
          "We could not save your enquiry right now. Please use the WhatsApp or phone buttons below.",
      },
      { status: 500 }
    );
  }

  const reference = enquiry.reference ?? enquiry.id;

  // 2. Record initial channel rows in enquiry_notifications (best-effort if table exists)
  const notificationRows = [
    {
      enquiry_id: enquiry.id,
      channel: "dashboard",
      status: "sent",
      attempts: 1,
      sent_at: nowIso,
    },
    {
      enquiry_id: enquiry.id,
      channel: "email",
      status: "pending",
      attempts: 0,
    },
    {
      enquiry_id: enquiry.id,
      channel: "whatsapp",
      status: "pending",
      attempts: 0,
    },
  ];

  const { error: notificationRowError } = await supabase
    .from("enquiry_notifications")
    .insert(notificationRows);

  if (notificationRowError) {
    console.error(
      `[enquiry:${enquiry.id}] enquiry_notifications insert skipped: ${notificationRowError.code ?? notificationRowError.message}`
    );
  }

  // 3. Deliver email (Resend) and WhatsApp (Meta Cloud API) notifications
  let emailStatus: ChannelDeliveryStatus = "not_configured";
  let whatsappStatus: ChannelDeliveryStatus = "not_configured";

  try {
    const outcomes = await dispatchAndRecordEnquiryNotifications({
      id: enquiry.id,
      reference,
      name: data.name,
      mobile: data.phone,
      whatsappNumber: effectiveWhatsApp,
      email: data.email,
      projectType: data.service,
      location: data.location,
      budgetRange: data.budgetRange,
      requirements: data.message,
      sourcePage: data.sourcePage,
      createdAt: enquiry.created_at,
    });

    for (const outcome of outcomes) {
      if (outcome.channel === "email") emailStatus = outcome.status;
      if (outcome.channel === "whatsapp") whatsappStatus = outcome.status;
    }
  } catch (err) {
    console.error(
      `[enquiry:${enquiry.id}] Unexpected notification dispatch error:`,
      err instanceof Error ? err.message : "unknown"
    );
  }

  // 4. Honest response contract:
  //    success ONLY when row is saved AND at least one delivery channel succeeded
  const delivered = emailStatus === "sent" || whatsappStatus === "sent";

  if (!delivered) {
    return NextResponse.json(
      {
        ok: false,
        saved: true,
        code: "NOTIFICATION_DELIVERY_FAILED",
        enquiryId: enquiry.id,
        reference,
        emailStatus,
        whatsappStatus,
        error:
          "Your enquiry was saved, but we could not send it automatically. Please use the WhatsApp or phone buttons below.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      saved: true,
      enquiryId: enquiry.id,
      reference,
      createdAt: enquiry.created_at,
      status: enquiry.status,
      emailStatus,
      whatsappStatus,
    },
    { status: 201 }
  );
}
