import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { PortalLoginForm } from "@/components/portal-login-form";
import { getPortalSessionContext } from "@/lib/portal-auth";

export const metadata: Metadata = {
  title: "Portal Login",
  robots: { index: false, follow: false },
};

interface PortalLoginPageProps {
  searchParams: Promise<{ reason?: string }>;
}

export default async function PortalLoginPage({ searchParams }: PortalLoginPageProps) {
  const params = await searchParams;
  const ctx = await getPortalSessionContext();

  if (
    ctx.authenticated &&
    ctx.active &&
    !ctx.requiresMfaChallenge &&
    !ctx.requiresMfaEnrollment
  ) {
    redirect("/portal");
  }

  return (
    <div className="min-h-screen bg-warm-ivory flex flex-col justify-center py-12 px-page-margin-mobile md:px-page-margin">
      <div className="max-w-lg w-full mx-auto flex flex-col gap-8">
        <div className="flex justify-center">
          <Link href="/" aria-label="SUNSHINE INFRA – home." className="inline-flex">
            <BrandLogo variant="primary" size="header" decorative />
          </Link>
        </div>

        <PortalLoginForm
          supabaseConfigured={ctx.configured}
          initialReason={params.reason}
          initialMfaState={
            ctx.authenticated
              ? {
                  needsChallenge: ctx.requiresMfaChallenge,
                  needsEnrollment: ctx.requiresMfaEnrollment,
                }
              : undefined
          }
        />
      </div>
    </div>
  );
}
