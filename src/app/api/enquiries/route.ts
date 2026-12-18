import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { enquiryPayloadSchema, extractFieldErrors } from "@/lib/enquiry-schema";
import { dispatchAndRecordEnquiryNotifications } from "@/lib/notifications";
import { checkEnquiryRateLimit } from "@/lib/rate-limit";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";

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

export async function POST(request: NextRequest) {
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

  if (
    rawBody &&
    typeof rawBody === "object" &&
    "hp_reference" in rawBody &&
    typeof (rawBody as { hp_reference?: unknown }).hp_reference === "string" &&
    (rawBody as { hp_reference: string }).hp_reference.trim().length > 0
  ) {
    return NextResponse.json(
      {
        ok: false,
        code: "SPAM_REJECTED",
        error: "Unable to process enquiry submission.",
      },
      { status: 400 }
    );
  }

  const parsed = enquiryPayloadSchema.safeParse(rawBody);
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
        code: "SUPABASE_NOT_CONFIGURED",
        error:
          "Your enquiry passed validation, but Supabase server storage is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel or .env.local to save enquiries.",
      },
      { status: 503 }
    );
  }

  const data = parsed.data;
  const nowIso = new Date().toISOString();

  // 1. Save the enquiry FIRST before any notification dispatch
  const { data: enquiry, error: enquiryError } = await supabase
    .from("enquiries")
    .insert({
      name: data.name,
      phone: data.phone,
      mobile: data.phone,
      whatsapp_number: data.whatsappNumber,
      email: data.email,
      service: data.service,
      project_type: data.service,
      location: data.location,
      budget_range: data.budgetRange,
      message: data.message,
      requirements: data.message,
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
    console.error("[/api/enquiries] Failed to insert enquiry:", enquiryError?.message);
    return NextResponse.json(
      {
        ok: false,
        code: "DATABASE_ERROR",
        error: "We could not save your enquiry right now. Please try again shortly.",
      },
      { status: 500 }
    );
  }

  const reference = enquiry.reference ?? enquiry.id;

  // 2. Create notification log rows (`dashboard` is immediately recorded; `email` & `whatsapp` start `pending`)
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

  const { error: notificationError } = await supabase
    .from("enquiry_notifications")
    .insert(notificationRows);

  if (notificationError) {
    console.error(
      "[/api/enquiries] Enquiry saved but notification rows failed:",
      notificationError.message
    );
  }

  // 3. Dispatch email & WhatsApp asynchronously inside try/catch — a failed delivery NEVER fails the enquiry
  try {
    await dispatchAndRecordEnquiryNotifications({
      id: enquiry.id,
      reference,
      name: data.name,
      mobile: data.phone,
      whatsappNumber: data.whatsappNumber,
      email: data.email,
      projectType: data.service,
      location: data.location,
      budgetRange: data.budgetRange,
      requirements: data.message,
      createdAt: enquiry.created_at,
    });
  } catch (dispatchErr) {
    console.error("[/api/enquiries] Notification dispatch warning:", dispatchErr);
  }

  return NextResponse.json(
    {
      ok: true,
      enquiryId: enquiry.id,
      reference,
      createdAt: enquiry.created_at,
      status: enquiry.status,
      notificationsQueued: !notificationError,
    },
    { status: 201 }
  );
}
