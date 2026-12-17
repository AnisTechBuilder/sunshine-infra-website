"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { HEADER_NAV_LINKS, SITE_META } from "@content/site-content";
import { EnquiryCtaLink } from "@/components/enquiry-cta-link";

export function SiteHeader() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const useTransparentHeroHeader = isHomePage && !isScrolled && !mobileMenuOpen;

  return (
    <header
      id="site-header"
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-header-transition ease-header-transition ${
        useTransparentHeroHeader
          ? "bg-transparent text-warm-ivory"
          : "bg-warm-ivory text-on-surface border-b border-outline-variant"
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin h-20 flex items-center justify-between gap-4 md:gap-8">
        {/* Wordmark */}
        <Link
          href="/"
          className="flex flex-col shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-gold"
        >
          <span className="font-headline text-headline-sm tracking-wide uppercase">
            {SITE_META.brandName}
          </span>
        </Link>

        {/* Primary Navigation (Desktop) */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-10">
          {HEADER_NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-label text-label-md uppercase transition-colors duration-state-change hover:text-champagne-gold ${
                  isActive ? "text-champagne-gold" : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4 md:gap-6 shrink-0">
          <Link
            href="/portal"
            className="hidden sm:inline-block font-label text-label-md uppercase transition-colors duration-state-change hover:text-champagne-gold shrink-0"
          >
            Portal Login
          </Link>
          <EnquiryCtaLink
            href="/contact#enquiry"
            data-component-id="button-primary-gold"
            data-component-type="button"
            data-component-variant="primary"
            className="hidden md:inline-flex shrink-0 items-center justify-center bg-champagne-gold text-on-accent px-5 py-3 rounded-none uppercase transition-colors duration-state-change ease-state-change hover:bg-antique-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
          >
            <span className="font-label text-label-sm uppercase">Start a Project</span>
          </EnquiryCtaLink>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-current/30 transition-colors duration-state-change hover:border-champagne-gold hover:text-champagne-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-warm-ivory text-on-surface border-t border-outline-variant px-page-margin-mobile md:px-page-margin py-8">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-5">
            {HEADER_NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`font-label text-label-lg uppercase py-1 border-b border-outline-variant/60 transition-colors duration-state-change hover:text-champagne-gold ${
                    isActive ? "text-champagne-gold" : "text-on-surface"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/team"
              className={`font-label text-label-lg uppercase py-1 border-b border-outline-variant/60 transition-colors duration-state-change hover:text-champagne-gold ${
                pathname === "/team" ? "text-champagne-gold" : "text-on-surface"
              }`}
            >
              Our Team
            </Link>
            <Link
              href="/portal"
              className={`font-label text-label-lg uppercase py-1 border-b border-outline-variant/60 transition-colors duration-state-change hover:text-champagne-gold ${
                pathname === "/portal" ? "text-champagne-gold" : "text-on-surface"
              }`}
            >
              Portal Login
            </Link>
            <div className="pt-2">
              <EnquiryCtaLink
                href="/contact#enquiry"
                onAfterNavigate={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center bg-champagne-gold text-on-accent px-6 py-4 rounded-none uppercase transition-colors duration-state-change hover:bg-antique-gold"
              >
                <span className="font-label text-label-lg uppercase">Start a Project</span>
              </EnquiryCtaLink>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
