"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { ENABLE_PORTAL, HEADER_NAV_LINKS, SITE_META } from "@content/site-content";
import { BrandLogo } from "@/components/brand-logo";
import { EnquiryCtaLink } from "@/components/enquiry-cta-link";

export function SiteHeader() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const openButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 40);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  function handleAnchorClick(
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    closeDrawer = false
  ) {
    if (closeDrawer) {
      setMobileMenuOpen(false);
    }
    if (href === "#team" && isHomePage) {
      event.preventDefault();
      const targetId = "team";
      const scrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth";
      window.requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: scrollBehavior, block: "start" });
          window.history.replaceState(null, "", "#team");
        }
      });
    }
  }

  // Focus trap, Escape key, and body scroll lock for full-screen mobile menu
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        openButtonRef.current?.focus();
        return;
      }

      if (event.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  // Hide public site header inside authenticated /portal workspace (portal uses its own header)
  if (pathname.startsWith("/portal")) {
    return null;
  }

  return (
    <header
      id="site-header"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-out ${
        isScrolled
          ? "bg-warm-ivory text-on-surface border-b border-outline-variant shadow-sm"
          : isHomePage
          ? "bg-warm-ivory/95 text-on-surface border-b border-outline-variant/60"
          : "bg-warm-ivory text-on-surface border-b border-outline-variant"
      }`}
    >
      <div
        className={`max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex items-center justify-between gap-4 lg:gap-8 transition-all duration-300 ${
          isScrolled ? "h-16 md:h-20" : "h-20 md:h-24"
        }`}
      >
        {/* Official Logo with light ivory backing so it stands out clearly over hero video */}
        <Link
          href="/"
          aria-label="SUNSHINE INFRA – home."
          className="flex items-center shrink-0 min-h-[44px] bg-warm-ivory px-2 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-gold"
        >
          <BrandLogo
            variant="primary"
            size={isScrolled ? "header-compact" : "header"}
            decorative
          />
        </Link>

        {/* Primary Navigation (Desktop) */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7 xl:gap-9">
          {HEADER_NAV_LINKS.map((item) => {
            const isAnchor = item.href.startsWith("#");
            const resolvedHref = isAnchor ? (isHomePage ? item.href : `/${item.href}`) : item.href;
            const isActive = isAnchor
              ? false
              : item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={resolvedHref}
                onClick={(event) => handleAnchorClick(event, item.href)}
                className={`whitespace-nowrap font-label text-label-md uppercase transition-colors duration-state-change hover:text-champagne-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-gold ${
                  isActive ? "text-champagne-gold" : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4 md:gap-5 shrink-0">
          {ENABLE_PORTAL && (
            <Link
              href="/portal/login"
              className="hidden sm:inline-block whitespace-nowrap font-label text-label-md uppercase transition-colors duration-state-change hover:text-champagne-gold shrink-0"
            >
              Portal Login
            </Link>
          )}
          <EnquiryCtaLink
            href="/#inquiry"
            data-component-id="button-primary-gold"
            data-component-type="button"
            data-component-variant="primary"
            className="hidden md:inline-flex shrink-0 items-center justify-center min-h-[44px] bg-champagne-gold text-on-accent px-5 py-3 rounded-none uppercase transition-colors duration-state-change ease-state-change hover:bg-antique-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
          >
            <span className="font-label text-label-sm uppercase">Inquiry</span>
          </EnquiryCtaLink>

          {/* Mobile Menu Open Button */}
          <button
            ref={openButtonRef}
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-panel"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-matte-black/30 text-on-surface transition-colors duration-state-change hover:border-champagne-gold hover:text-antique-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Full-Screen Mobile / Tablet Navigation Panel */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-panel"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="lg:hidden fixed inset-0 z-50 bg-warm-ivory text-on-surface flex flex-col justify-between px-page-margin-mobile py-6 overflow-y-auto"
        >
          <div className="flex items-center justify-between border-b border-outline-variant pb-4">
            <Link
              href="/"
              aria-label="SUNSHINE INFRA – home."
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center min-h-[48px]"
            >
              <BrandLogo variant="primary" size="header" decorative />
            </Link>
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close navigation menu"
              onClick={() => {
                setMobileMenuOpen(false);
                openButtonRef.current?.focus();
              }}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-matte-black/30 text-on-surface hover:border-champagne-gold hover:text-antique-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Full-screen mobile navigation" className="flex flex-col gap-2 py-8">
            {HEADER_NAV_LINKS.map((item) => {
              const isAnchor = item.href.startsWith("#");
              const resolvedHref = isAnchor ? (isHomePage ? item.href : `/${item.href}`) : item.href;
              const isActive = isAnchor
                ? false
                : item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={resolvedHref}
                  onClick={(event) => handleAnchorClick(event, item.href, true)}
                  className={`flex items-center min-h-[48px] font-label text-label-lg uppercase border-b border-outline-variant/60 transition-colors duration-state-change hover:text-champagne-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-gold ${
                    isActive ? "text-antique-gold" : "text-on-surface"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {ENABLE_PORTAL && (
              <Link
                href="/portal/login"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center min-h-[48px] font-label text-label-lg uppercase border-b border-outline-variant/60 transition-colors duration-state-change hover:text-champagne-gold ${
                  pathname.startsWith("/portal") ? "text-antique-gold" : "text-on-surface"
                }`}
              >
                Portal Login
              </Link>
            )}
          </nav>

          <div className="pt-4 pb-4 flex flex-col gap-3">
            <EnquiryCtaLink
              href="/#inquiry"
              onAfterNavigate={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center min-h-[48px] bg-champagne-gold text-on-accent px-6 py-3.5 rounded-none uppercase transition-colors duration-state-change hover:bg-antique-gold"
            >
              <span className="font-label text-label-lg uppercase">Inquiry</span>
            </EnquiryCtaLink>
            <p className="font-body text-body-sm text-on-surface-variant text-center">
              {SITE_META.studioSubtitle}
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
