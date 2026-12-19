import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { enquiryApiSchema, extractFieldErrors } from "@/lib/enquiry-schema";
import { checkEnquiryRateLimit } from "@/lib/rate-limit";
import { getSupabaseAdminClient } from "@/lib/supabase-server";
import { buildEnquiryWhatsAppUrl } from "@/lib/whatsapp-link";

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

const SAVE_FAILED_ERROR =
  "Sorry, we could not save your enquiry. Please call +91 880 663 7613 or try again.";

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

  // Reject honeypot bot submissions silently (no DB write, no WhatsApp URL, no logs)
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
        error: SAVE_FAILED_ERROR,
      },
      { status: 503 }
    );
  }

  const data = parsed.data;
  const nowIso = new Date().toISOString();
  const effectiveWhatsApp = data.whatsappNumber || data.phone;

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
        error: SAVE_FAILED_ERROR,
      },
      { status: 500 }
    );
  }

  const reference = enquiry.reference ?? enquiry.id;
  const whatsappUrl = buildEnquiryWhatsAppUrl({
    name: data.name,
    phone: data.phone,
    email: data.email,
    message: data.message,
    submittedAt: enquiry.created_at,
  });

  return NextResponse.json(
    {
      ok: true,
      saved: true,
      enquiryId: enquiry.id,
      reference,
      createdAt: enquiry.created_at,
      status: enquiry.status,
      whatsappUrl,
    },
    { status: 201 }
  );
}
