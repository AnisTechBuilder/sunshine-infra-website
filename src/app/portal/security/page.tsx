import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPortalSessionContext } from "@/lib/portal-auth";
import { PortalShell } from "@/components/portal-shell";
import { PortalMfaSettings } from "@/components/portal-mfa-settings";

export const metadata: Metadata = {
  title: "Portal Security & MFA",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PortalSecurityPage() {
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

  const role = ctx.role ?? "owner";
  const roleLabel = ctx.roleDef?.label ?? "Setup Required";
  const allowedModules = ctx.roleDef?.modules ?? ["dashboard", "projects"];

  return (
    <PortalShell
      displayName={ctx.displayName ?? "Portal Setup"}
      roleLabel={roleLabel}
      role={role}
      allowedModules={allowedModules}
    >
      <PortalMfaSettings
        dbConfigured={ctx.configured}
        hasVerifiedTotp={ctx.hasVerifiedTotp}
        requiresMfa={Boolean(ctx.roleDef?.requiresMfa)}
        roleLabel={roleLabel}
        allowedModules={allowedModules}
      />
    </PortalShell>
  );
}
