import { NextRequest, NextResponse } from "next/server";
import { canManageEnquiries, getPortalSessionContext, writeAuditLog } from "@/lib/portal-auth";
import { sendResendEmailNotification } from "@/lib/notifications";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";

function isAuthorizedCron(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${secret}`;
}

async function runFollowUpReminders(dryRunOverride?: boolean) {
  const admin = getSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Supabase not configured." }, { status: 503 });
  }

  const now = new Date();
  const todayStartIso = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  ).toISOString();

  const { data: overdueRows, error } = await admin
    .from("enquiries")
    .select(
      "id, reference, created_at, name, phone, mobile, whatsapp_number, email, service, project_type, location, budget_range, message, requirements, status, assigned_to, next_follow_up_at, last_reminder_sent_at"
    )
    .not("assigned_to", "is", null)
    .not("next_follow_up_at", "is", null)
    .lt("next_follow_up_at", now.toISOString())
    .not("status", "in", "(converted,closed)");

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  const candidates = (overdueRows ?? []).filter(
    (row) => !row.last_reminder_sent_at || row.last_reminder_sent_at < todayStartIso
  );

  if (candidates.length === 0) {
    return NextResponse.json({ ok: true, processed: 0, sent: 0 });
  }

  const assigneeIds = Array.from(new Set(candidates.map((c) => c.assigned_to as string)));
  const { data: profiles } = await admin
    .from("profiles")
    .select("user_id, email, display_name, active")
    .in("user_id", assigneeIds)
    .eq("active", true);

  const emailByUser = new Map<string, string>();
  for (const p of profiles ?? []) {
    if (p.email) emailByUser.set(p.user_id, p.email);
  }

  let sentCount = 0;

  for (const row of candidates) {
    const recipient = emailByUser.get(row.assigned_to as string);
    if (!recipient) continue;

    const outcome = await sendResendEmailNotification(
      {
        id: row.id,
        reference: row.reference ?? row.id,
        name: row.name,
        mobile: row.mobile ?? row.phone ?? "",
        whatsappNumber: row.whatsapp_number ?? row.phone ?? "",
        email: row.email ?? "",
        projectType: row.project_type ?? row.service ?? "",
        location: row.location ?? "",
        budgetRange: row.budget_range ?? "Not sure",
        requirements: row.requirements ?? row.message ?? "",
        createdAt: row.created_at,
      },
      {
        dryRun: dryRunOverride,
        overrideRecipient: recipient,
        subjectPrefix: "[OVERDUE FOLLOW-UP REMINDER]",
      }
    );

    if (outcome.status === "sent") {
      sentCount++;
      await admin
        .from("enquiries")
        .update({ last_reminder_sent_at: now.toISOString() })
        .eq("id", row.id);

      await writeAuditLog({
        userId: row.assigned_to as string,
        email: recipient,
        eventType: "reminder_sent",
        metadata: {
          enquiryId: row.id,
          reference: row.reference,
          dryRun: Boolean(outcome.dryRun),
        },
      });
    }
  }

  return NextResponse.json({
    ok: true,
    processed: candidates.length,
    sent: sentCount,
  });
}

export async function GET(request: NextRequest) {
  if (!isAuthorizedCron(request)) {
    const ctx = await getPortalSessionContext();
    if (!ctx.authenticated || !ctx.active || !ctx.role || !canManageEnquiries(ctx.role)) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
  }
  return runFollowUpReminders();
}

export async function POST(request: NextRequest) {
  if (!isAuthorizedCron(request)) {
    const ctx = await getPortalSessionContext();
    if (!ctx.authenticated || !ctx.active || !ctx.role || !canManageEnquiries(ctx.role)) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
  }
  return runFollowUpReminders();
}
