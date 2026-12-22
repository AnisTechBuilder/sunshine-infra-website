import { NextRequest, NextResponse } from "next/server";
import { enquiryPayloadSchema, extractFieldErrors } from "@/lib/enquiry-schema";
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
          "Your enquiry passed validation, but Supabase server storage is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local to save enquiries.",
      },
      { status: 503 }
    );
  }

  const data = parsed.data;

  // 1. Save the enquiry FIRST before queueing notification records (Blueprint Section 5 & 7)
  const { data: enquiry, error: enquiryError } = await supabase
    .from("enquiries")
    .insert({
      name: data.name,
      phone: data.phone,
      email: data.email === "" ? null : data.email,
      service: data.service,
      message: data.message === "" ? null : data.message,
      consent_given: data.consent,
      status: "New",
      assigned_to: null,
      source: "website",
    })
    .select("id, created_at, status")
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

  // 2. Create one Pending notification record per channel for Phase 4 dispatch
  const channels = ["dashboard", "email", "whatsapp"] as const;
  const notificationRows = channels.map((channel) => ({
    enquiry_id: enquiry.id,
    channel,
    status: "Pending",
    attempts: 0,
  }));

  const { error: notificationError } = await supabase
    .from("enquiry_notifications")
    .insert(notificationRows);

  if (notificationError) {
    console.error(
      "[/api/enquiries] Enquiry saved but notification rows failed:",
      notificationError.message
    );
  }

  return NextResponse.json(
    {
      ok: true,
      enquiryId: enquiry.id,
      createdAt: enquiry.created_at,
      status: enquiry.status,
      notificationsQueued: !notificationError,
    },
    { status: 201 }
  );
}
