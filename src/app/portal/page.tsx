import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, FolderKanban, Inbox } from "lucide-react";
import { canManageEnquiries, canManageProjects, getPortalSessionContext } from "@/lib/portal-auth";
import { getPortalDashboardData } from "@/lib/projects-data";
import { PortalShell } from "@/components/portal-shell";

export const metadata: Metadata = {
  title: "Dashboard Overview",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PortalDashboardPage() {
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

  const dashboard = await getPortalDashboardData(ctx);
  const role = ctx.role ?? "owner";
  const roleLabel = ctx.roleDef?.label ?? "Setup Required";
  const allowedModules = ctx.roleDef?.modules ?? ["dashboard", "enquiries", "projects"];

  const cards = [
    { label: "Total Projects", value: dashboard.counts.total },
    { label: "Ongoing Projects", value: dashboard.counts.ongoing },
    { label: "Completed Projects", value: dashboard.counts.completed },
    { label: "Upcoming Projects", value: dashboard.counts.upcoming },
    { label: "New Enquiries (Unread)", value: dashboard.counts.unreadEnquiries },
  ];

  return (
    <PortalShell
      displayName={ctx.displayName ?? "Portal Setup"}
      roleLabel={roleLabel}
      role={role}
      allowedModules={allowedModules}
      initialUnreadEnquiries={dashboard.counts.unreadEnquiries}
    >
      <div className="flex flex-col gap-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant pb-6">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md uppercase text-antique-gold">
              Studio Operations
            </span>
            <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.15] text-on-surface">
              Dashboard Overview
            </h1>
          </div>

          <div className="flex flex-wrap gap-3">
            {canManageEnquiries(role) && (
              <Link
                href="/portal/enquiries"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] border border-matte-black px-5 py-3 font-label text-label-md uppercase text-on-surface hover:bg-matte-black hover:text-warm-ivory transition-colors"
              >
                <Inbox className="w-4 h-4" aria-hidden="true" />
                <span>Manage Enquiries</span>
              </Link>
            )}
            {canManageProjects(role) && ctx.authenticated && (
              <Link
                href="/portal/projects"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-matte-black text-warm-ivory px-6 py-3 font-label text-label-md uppercase hover:bg-champagne-gold hover:text-on-accent transition-colors"
              >
                <FolderKanban className="w-4 h-4" aria-hidden="true" />
                <span>Manage Projects</span>
              </Link>
            )}
          </div>
        </div>

        {!dashboard.dbConfigured && (
          <div
            role="note"
            className="bg-sand-linen border-l-4 border-champagne-gold border border-outline-variant p-5 flex flex-col gap-2"
          >
            <p className="font-label text-label-sm uppercase text-antique-gold">
              Supabase Environment Variables Required
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Dashboard metrics read directly from PostgreSQL. Configure{" "}
              <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,
              and <code>SUPABASE_SERVICE_ROLE_KEY</code> and apply the Phase A migration to load
              live project counts, enquiries, and role-authenticated sessions.
            </p>
            <div>
              <Link
                href="/portal/login"
                className="font-label text-label-sm uppercase text-on-surface underline decoration-champagne-gold underline-offset-4"
              >
                Open Portal Login
              </Link>
            </div>
          </div>
        )}

        {/* 5 KPI Summary Cards */}
        <section aria-label="Key project and enquiry metrics">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {cards.map((card) => (
              <div
                key={card.label}
                className="bg-sand-linen border border-outline-variant border-t-2 border-t-champagne-gold p-6 flex flex-col justify-between gap-3"
              >
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  {card.label}
                </span>
                <span className="font-display text-display-lg text-on-surface tabular-nums">
                  {card.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Ongoing Projects Progress + Recent Enquiries */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Ongoing Projects */}
          <section className="lg:col-span-7 bg-sand-linen/60 border border-outline-variant p-6 sm:p-8 flex flex-col gap-6">
            <div className="flex items-center justify-between gap-4 border-b border-outline-variant pb-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-antique-gold">
                  Active Execution
                </span>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Ongoing Projects Progress
                </h2>
              </div>
              {canManageProjects(role) && (
                <Link
                  href="/portal/projects"
                  className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-on-surface hover:text-antique-gold"
                >
                  All Projects <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>

            {dashboard.ongoingProjects.length === 0 ? (
              <p className="font-body text-body-sm text-on-surface-variant">
                No ongoing projects recorded in the database yet.
              </p>
            ) : (
              <div className="flex flex-col gap-5">
                {dashboard.ongoingProjects.map((project) => (
                  <div
                    key={project.id}
                    className="bg-warm-ivory border border-outline-variant p-4 flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-headline text-headline-sm text-on-surface">
                          {project.title}
                        </h3>
                        <p className="font-label text-label-sm uppercase text-on-surface-variant">
                          {project.category} · {project.location || "Location pending"}
                        </p>
                      </div>
                      <span className="font-label text-label-md uppercase text-antique-gold tabular-nums">
                        {project.progressPercent}%
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuenow={project.progressPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${project.title} progress`}
                      className="w-full h-2.5 bg-sand-linen overflow-hidden"
                    >
                      <div
                        className="h-full bg-champagne-gold transition-all duration-300"
                        style={{ width: `${project.progressPercent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Enquiries (Admin Roles Only) */}
          <section className="lg:col-span-5 bg-sand-linen/60 border border-outline-variant p-6 sm:p-8 flex flex-col gap-6">
            <div className="flex items-center justify-between gap-4 border-b border-outline-variant pb-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-antique-gold">
                  Intake Queue
                </span>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Recent Enquiries
                </h2>
              </div>
              <Inbox className="w-5 h-5 text-antique-gold" aria-hidden="true" />
            </div>

            {role === "client" ? (
              <p className="font-body text-body-sm text-on-surface-variant">
                Enquiries are visible only to internal studio roles.
              </p>
            ) : dashboard.recentEnquiries.length === 0 ? (
              <p className="font-body text-body-sm text-on-surface-variant">
                No enquiries stored in the database yet.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {dashboard.recentEnquiries.map((enquiry) => (
                  <Link
                    key={enquiry.id}
                    href={`/portal/enquiries?id=${enquiry.id}`}
                    className="bg-warm-ivory border border-outline-variant hover:border-champagne-gold p-4 flex flex-col gap-1.5 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-body-md font-medium text-on-surface">
                        {enquiry.name}
                      </span>
                      <span
                        className={`px-2 py-0.5 font-label text-label-sm uppercase border ${
                          enquiry.isRead
                            ? "border-outline-variant text-on-surface-variant"
                            : "border-champagne-gold bg-champagne-gold/20 text-on-surface"
                        }`}
                      >
                        {enquiry.isRead ? enquiry.status : "Unread"}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {enquiry.service} · {enquiry.phone}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant/80">
                      {new Date(enquiry.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </PortalShell>
  );
}
