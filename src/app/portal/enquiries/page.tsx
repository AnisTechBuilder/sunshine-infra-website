import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { canManageEnquiries, getPortalSessionContext } from "@/lib/portal-auth";
import { getPortalEnquiriesData } from "@/lib/enquiries-data";
import { PortalShell } from "@/components/portal-shell";
import { PortalEnquiriesManager } from "@/components/portal-enquiries-manager";

export const metadata: Metadata = {
  title: "Enquiry Management",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

interface PortalEnquiriesPageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function PortalEnquiriesPage({ searchParams }: PortalEnquiriesPageProps) {
  const params = await searchParams;
  const ctx = await getPortalSessionContext();

  if (
    ctx.configured &&
    (!ctx.authenticated ||
      !ctx.active ||
      !ctx.role ||
      ctx.requiresMfaChallenge ||
      ctx.requiresMfaEnrollment)
  ) {
    redirect("/portal/login");
  }

  if (ctx.configured && ctx.role && !canManageEnquiries(ctx.role)) {
    redirect("/portal");
  }

  const data = await getPortalEnquiriesData(ctx);
  const role = ctx.role ?? "owner";
  const roleLabel = ctx.roleDef?.label ?? "Setup Required";
  const allowedModules = ctx.roleDef?.modules ?? ["dashboard", "enquiries", "projects"];

  return (
    <PortalShell
      displayName={ctx.displayName ?? "Portal Setup"}
      roleLabel={roleLabel}
      role={role}
      allowedModules={allowedModules}
      initialUnreadEnquiries={data.unreadCount}
    >
      <PortalEnquiriesManager
        initialEnquiries={data.enquiries}
        staffMembers={data.staffMembers}
        currentUserId={ctx.userId}
        dbConfigured={ctx.configured}
        initialSelectedId={params.id}
      />
    </PortalShell>
  );
}
