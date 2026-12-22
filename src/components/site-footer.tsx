import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import {
  FOOTER_NAV_LINKS,
  LEGAL_NAV_LINKS,
  SITE_META,
  STUDIO_CONTACT,
} from "@content/site-content";
import { BrandLogo } from "@/components/brand-logo";

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-matte-black text-warm-ivory pt-20 pb-20 sm:pb-12">
      <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-12 md:gap-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <Link
              href="/"
              aria-label="SUNSHINE INFRA – home."
              className="inline-flex items-center self-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-gold"
            >
              <BrandLogo variant="light" size="footer" decorative />
            </Link>
            <p className="font-body text-body-sm text-on-dark-muted max-w-xs text-pretty">
              {SITE_META.tagline}
            </p>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <span className="font-label text-label-md uppercase text-champagne-gold">
              Navigation
            </span>
            <ul className="flex flex-col gap-1">
              {FOOTER_NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center min-h-[44px] font-body text-body-sm text-warm-ivory hover:text-champagne-gold transition-colors duration-state-change"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Column */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <span className="font-label text-label-md uppercase text-champagne-gold">Legal</span>
            <ul className="flex flex-col gap-1">
              {LEGAL_NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center min-h-[44px] font-body text-body-sm text-warm-ivory hover:text-champagne-gold transition-colors duration-state-change"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Connect Column */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md uppercase text-champagne-gold">
                Contact
              </span>
              <a
                href={STUDIO_CONTACT.phoneHref}
                className="inline-flex items-center min-h-[44px] font-body text-body-sm text-warm-ivory hover:text-champagne-gold transition-colors tabular-nums"
              >
                Phone: {STUDIO_CONTACT.phone}
              </a>
              <a
                href={STUDIO_CONTACT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-[44px] font-body text-body-sm text-on-dark-muted hover:text-champagne-gold transition-colors tabular-nums"
              >
                WhatsApp: {STUDIO_CONTACT.whatsappDisplay}
              </a>
              <a
                href={STUDIO_CONTACT.emailHref}
                className="inline-flex items-center min-h-[44px] font-body text-body-sm text-warm-ivory hover:text-champagne-gold transition-colors break-all"
              >
                {STUDIO_CONTACT.email}
              </a>
              <address className="not-italic font-body text-body-sm text-on-dark-muted text-pretty pt-1 flex flex-col gap-0.5">
                <span>{STUDIO_CONTACT.addressLine1}</span>
                <span>{STUDIO_CONTACT.addressLine2}</span>
                {STUDIO_CONTACT.pinCode ? <span>{STUDIO_CONTACT.pinCode}</span> : null}
              </address>
            </div>

            <div className="flex flex-col gap-3">
              <span className="font-label text-label-md uppercase text-champagne-gold">
                Connect
              </span>
              <div className="flex flex-wrap items-center gap-3">
                {STUDIO_CONTACT.socialLinks.map((social) => {
                  const Icon = social.platform === "whatsapp" ? MessageCircle : Mail;
                  const isExternal = social.href.startsWith("http");
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      aria-label={social.label}
                      title={social.label}
                      className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-on-dark-muted text-warm-ivory hover:border-champagne-gold hover:text-champagne-gold transition-colors duration-state-change"
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-on-dark-muted/30 pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="font-body text-body-sm text-on-dark-muted">
            © {currentYear} {SITE_META.fullBrandTitle}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
