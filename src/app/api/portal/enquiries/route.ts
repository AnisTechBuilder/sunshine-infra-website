import { NextRequest, NextResponse } from "next/server";
import { canManageEnquiries, getPortalSessionContext } from "@/lib/portal-auth";
import { getPortalEnquiriesData, getUnreadEnquiriesCount } from "@/lib/enquiries-data";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const ctx = await getPortalSessionContext();
  if (!ctx.configured) {
    return NextResponse.json({ ok: false, error: "Supabase not configured." }, { status: 503 });
  }
  if (!ctx.authenticated || !ctx.active || !ctx.role) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!canManageEnquiries(ctx.role)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }
  if (ctx.requiresMfaChallenge || ctx.requiresMfaEnrollment) {
    return NextResponse.json({ ok: false, error: "MFA required." }, { status: 403 });
  }

  const sp = request.nextUrl.searchParams;
  if (sp.get("summary") === "1") {
    const unreadCount = await getUnreadEnquiriesCount(ctx);
    return NextResponse.json({ ok: true, unreadCount });
  }

  const data = await getPortalEnquiriesData(ctx, {
    q: sp.get("q") ?? undefined,
    status: sp.get("status") ?? undefined,
    projectType: sp.get("projectType") ?? undefined,
    budgetRange: sp.get("budgetRange") ?? undefined,
    assignedTo: sp.get("assignedTo") ?? undefined,
    dateFrom: sp.get("dateFrom") ?? undefined,
    dateTo: sp.get("dateTo") ?? undefined,
  });

  return NextResponse.json({ ok: true, ...data });
}
