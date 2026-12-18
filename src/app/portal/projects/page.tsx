import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { canManageProjects, canViewProjectsModule, getPortalSessionContext } from "@/lib/portal-auth";
import { getPortalProjects } from "@/lib/projects-data";
import { getUnreadEnquiriesCount } from "@/lib/enquiries-data";
import { PortalShell } from "@/components/portal-shell";
import { PortalProjectsManager } from "@/components/portal-projects-manager";

export const metadata: Metadata = {
  title: "Manage Projects",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PortalProjectsPage() {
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

  if (ctx.configured && ctx.role && !canViewProjectsModule(ctx.role)) {
    redirect("/portal");
  }

  const [projects, unreadCount] = await Promise.all([
    getPortalProjects(ctx),
    getUnreadEnquiriesCount(ctx),
  ]);
  const role = ctx.role ?? "owner";
  const roleLabel = ctx.roleDef?.label ?? "Setup Required";
  const allowedModules = ctx.roleDef?.modules ?? ["dashboard", "enquiries", "projects"];

  return (
    <PortalShell
      displayName={ctx.displayName ?? "Portal Setup"}
      roleLabel={roleLabel}
      role={role}
      allowedModules={allowedModules}
      initialUnreadEnquiries={unreadCount}
    >
      <PortalProjectsManager
        initialProjects={projects}
        canEdit={Boolean(ctx.authenticated && ctx.role && canManageProjects(ctx.role))}
        dbConfigured={ctx.configured}
      />
    </PortalShell>
  );
}
