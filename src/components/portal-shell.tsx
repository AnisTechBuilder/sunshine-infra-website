"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import type { PortalModule, PortalRole } from "@/lib/portal-roles";

const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

interface PortalShellProps {
  displayName: string;
  roleLabel: string;
  role: PortalRole;
  allowedModules: PortalModule[];
  initialUnreadEnquiries?: number;
  children: ReactNode;
}

const NAV_ITEMS: { label: string; href: string; module: PortalModule }[] = [
  { label: "Dashboard", href: "/portal", module: "dashboard" },
  { label: "Enquiries", href: "/portal/enquiries", module: "enquiries" },
  { label: "Projects", href: "/portal/projects", module: "projects" },
  { label: "My Projects", href: "/portal/projects", module: "client_projects" },
];

export function PortalShell({
  displayName,
  roleLabel,
  allowedModules,
  initialUnreadEnquiries = 0,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(initialUnreadEnquiries);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const performLogout = useCallback(
    async (reason: "manual" | "timeout") => {
      setSigningOut(true);
      try {
        await fetch("/api/portal/auth/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason }),
        });
      } catch {
        // Proceed to login redirect even if network request fails
      }
      router.push(reason === "timeout" ? "/portal/login?reason=timeout" : "/portal/login");
      router.refresh();
    },
    [router]
  );

  useEffect(() => {
    function resetTimer() {
      if (timeoutRef.current) {
        globalThis.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = globalThis.setTimeout(() => {
        void performLogout("timeout");
      }, INACTIVITY_TIMEOUT_MS);
    }

    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      if (timeoutRef.current) {
        globalThis.clearTimeout(timeoutRef.current);
      }
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [performLogout]);

  const visibleNav = NAV_ITEMS.filter((item) => allowedModules.includes(item.module));

  useEffect(() => {
    if (!allowedModules.includes("enquiries")) return;
    let active = true;

    async function pollUnread() {
      try {
        const res = await fetch("/api/portal/enquiries?summary=1");
        if (!res.ok) return;
        const data = (await res.json()) as { unreadCount?: number };
        if (active && typeof data.unreadCount === "number") {
          setUnreadCount(data.unreadCount);
        }
      } catch {
        // Ignore transient network errors during passive header polling
      }
    }

    const timer = globalThis.setInterval(() => {
      void pollUnread();
    }, 30_000);
    return () => {
      active = false;
      globalThis.clearInterval(timer);
    };
  }, [allowedModules]);

  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-on-surface">
      <header className="sticky top-0 z-40 bg-warm-ivory border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              aria-label="SUNSHINE INFRA – home."
              className="flex items-center min-h-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-gold"
            >
              <BrandLogo variant="primary" size="header-compact" decorative />
            </Link>
            <nav aria-label="Portal navigation" className="hidden md:flex items-center gap-6">
              {visibleNav.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={`${item.module}-${item.href}`}
                    href={item.href}
                    className={`font-label text-label-md uppercase min-h-[44px] inline-flex items-center gap-2 transition-colors ${
                      active
                        ? "text-antique-gold border-b-2 border-champagne-gold"
                        : "text-on-surface hover:text-champagne-gold"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.module === "enquiries" && unreadCount > 0 && (
                      <span
                        aria-label={`${unreadCount} unread enquiries`}
                        className="px-1.5 py-0.5 bg-champagne-gold text-on-accent text-[11px] font-semibold tabular-nums"
                      >
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                );
              })}
              <Link
                href="/portal/security"
                className={`font-label text-label-md uppercase min-h-[44px] inline-flex items-center transition-colors ${
                  pathname === "/portal/security"
                    ? "text-antique-gold border-b-2 border-champagne-gold"
                    : "text-on-surface hover:text-champagne-gold"
                }`}
              >
                Security
              </Link>
              <Link
                href="/projects"
                className="font-label text-label-md uppercase min-h-[44px] inline-flex items-center text-on-surface-variant hover:text-on-surface"
              >
                Public Site
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden sm:flex flex-col items-end">
              <span className="font-body text-body-sm text-on-surface font-medium">
                {displayName}
              </span>
              <span className="font-label text-label-sm uppercase text-antique-gold">
                {roleLabel}
              </span>
            </div>

            <button
              type="button"
              disabled={signingOut}
              onClick={() => void performLogout("manual")}
              className="hidden md:inline-flex items-center gap-2 min-h-[44px] px-4 py-2 border border-matte-black font-label text-label-sm uppercase text-on-surface hover:bg-matte-black hover:text-warm-ivory transition-colors disabled:opacity-50"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
            </button>

            <button
              type="button"
              aria-label={mobileNavOpen ? "Close portal menu" : "Open portal menu"}
              onClick={() => setMobileNavOpen((p) => !p)}
              className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-matte-black/30"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden border-t border-outline-variant bg-warm-ivory px-page-margin-mobile py-4 flex flex-col gap-3">
            <div className="pb-2 border-b border-outline-variant/60">
              <p className="font-body text-body-sm font-medium">{displayName}</p>
              <p className="font-label text-label-sm uppercase text-antique-gold">{roleLabel}</p>
            </div>
            {visibleNav.map((item) => (
              <Link
                key={`${item.module}-${item.href}`}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className="min-h-[44px] flex items-center justify-between font-label text-label-md uppercase text-on-surface"
              >
                <span>{item.label}</span>
                {item.module === "enquiries" && unreadCount > 0 && (
                  <span className="px-2 py-0.5 bg-champagne-gold text-on-accent text-[11px] font-semibold tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </Link>
            ))}
            <Link
              href="/portal/security"
              onClick={() => setMobileNavOpen(false)}
              className="min-h-[44px] flex items-center font-label text-label-md uppercase text-on-surface"
            >
              Security &amp; MFA
            </Link>
            <Link
              href="/projects"
              onClick={() => setMobileNavOpen(false)}
              className="min-h-[44px] flex items-center font-label text-label-md uppercase text-on-surface-variant"
            >
              Public Site
            </Link>
            <button
              type="button"
              disabled={signingOut}
              onClick={() => void performLogout("manual")}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] border border-matte-black px-4 py-2 font-label text-label-sm uppercase"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-page-margin-mobile md:px-page-margin py-8 md:py-12">
        {children}
      </main>
    </div>
  );
}
