import { NextRequest, NextResponse } from "next/server";
import { canManageEnquiries, getPortalSessionContext } from "@/lib/portal-auth";
import { getPortalEnquiriesData } from "@/lib/enquiries-data";
import { buildEnquiriesCsv } from "@/lib/enquiry-csv";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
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

  const sp = request.nextUrl.searchParams;
  const { enquiries } = await getPortalEnquiriesData(ctx, {
    q: sp.get("q") ?? undefined,
    status: sp.get("status") ?? undefined,
    projectType: sp.get("projectType") ?? undefined,
    budgetRange: sp.get("budgetRange") ?? undefined,
    assignedTo: sp.get("assignedTo") ?? undefined,
    dateFrom: sp.get("dateFrom") ?? undefined,
    dateTo: sp.get("dateTo") ?? undefined,
  });

  const csv = buildEnquiriesCsv(
    enquiries.map((e) => ({
      reference: e.reference,
      createdAt: e.createdAt,
      name: e.name,
      mobile: e.mobile,
      whatsappNumber: e.whatsappNumber,
      email: e.email,
      projectType: e.projectType,
      location: e.location,
      budgetRange: e.budgetRange,
      status: e.status,
      priority: e.priority,
      assigneeName: e.assigneeName ?? "Unassigned",
      nextFollowUpAt: e.nextFollowUpAt ?? "",
      lastContactedAt: e.lastContactedAt ?? "",
      requirements: e.requirements,
    }))
  );

  const dateTag = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="sunshine-infra-enquiries-${dateTag}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
