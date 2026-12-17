import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { CONTACT_INFO } from "@content/site-content";
import { PlaceholderBadge } from "@/components/placeholder-badge";

interface StudioContactCardProps {
  showOfficeHours?: boolean;
  showDirectionsButton?: boolean;
  variant?: "ivory" | "sand";
}

export function StudioContactCard({
  showOfficeHours = false,
  showDirectionsButton = false,
  variant = "sand",
}: StudioContactCardProps) {
  const cardBg = variant === "ivory" ? "bg-warm-ivory" : "bg-sand-linen";

  return (
    <div className={`${cardBg} border-t-2 border-champagne-gold p-6 sm:p-8 flex flex-col gap-6`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-label text-label-md uppercase text-on-surface">
          Studio Office
        </span>
        <PlaceholderBadge label="PIN & Hours Placeholder" />
      </div>

      <div className="flex flex-col gap-4">
        {/* Address (separate lines) */}
        <div className="flex items-start gap-3">
          <MapPin className="w-4 h-4 text-antique-gold mt-1 shrink-0" aria-hidden="true" />
          <address className="not-italic font-body text-body-sm text-on-surface flex flex-col gap-0.5">
            <span>{CONTACT_INFO.addressLine1}</span>
            <span className="text-on-surface-variant">{CONTACT_INFO.addressLine2}</span>
            <span className="text-on-surface-variant">{CONTACT_INFO.pinCodePlaceholder}</span>
          </address>
        </div>

        {/* Main Phone */}
        <div className="flex items-start gap-3">
          <Phone className="w-4 h-4 text-antique-gold mt-3 shrink-0" aria-hidden="true" />
          <div className="flex flex-col">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Main Phone
            </span>
            <a
              href={CONTACT_INFO.phoneHref}
              className="inline-flex items-center min-h-[44px] font-body text-body-md text-on-surface hover:text-antique-gold transition-colors tabular-nums"
            >
              {CONTACT_INFO.phone}
            </a>
          </div>
        </div>

        {/* WhatsApp Number */}
        <div className="flex items-start gap-3">
          <MessageCircle
            className="w-4 h-4 text-antique-gold mt-3 shrink-0"
            aria-hidden="true"
          />
          <div className="flex flex-col">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              WhatsApp
            </span>
            <a
              href={CONTACT_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] font-body text-body-md text-on-surface hover:text-antique-gold transition-colors tabular-nums"
            >
              {CONTACT_INFO.whatsappDisplay}
            </a>
          </div>
        </div>

        {/* Email */}
        <div className="flex items-start gap-3">
          <Mail className="w-4 h-4 text-antique-gold mt-3 shrink-0" aria-hidden="true" />
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Email
            </span>
            <a
              href={CONTACT_INFO.emailHref}
              className="inline-flex items-center min-h-[44px] font-body text-body-sm text-on-surface hover:text-antique-gold transition-colors underline decoration-champagne-gold/60 underline-offset-4 break-all"
            >
              {CONTACT_INFO.email}
            </a>
          </div>
        </div>

        {/* Office Hours */}
        {showOfficeHours && (
          <div className="flex items-start gap-3">
            <Clock className="w-4 h-4 text-antique-gold mt-1 shrink-0" aria-hidden="true" />
            <p className="font-body text-body-sm text-on-surface-variant">
              {CONTACT_INFO.officeHours}
            </p>
          </div>
        )}
      </div>

      <div className="border-t border-outline-variant pt-5 flex flex-col gap-3">
        <a
          href={CONTACT_INFO.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2.5 min-h-[44px] bg-matte-black text-warm-ivory px-5 py-3 font-label text-label-md uppercase transition-colors duration-state-change hover:bg-champagne-gold hover:text-on-accent"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          Chat on WhatsApp
        </a>
        <a
          href={CONTACT_INFO.emailHref}
          className="inline-flex items-center justify-center gap-2.5 min-h-[44px] border border-matte-black text-on-surface px-5 py-3 font-label text-label-md uppercase transition-colors duration-state-change hover:bg-matte-black hover:text-warm-ivory"
        >
          <Mail className="w-4 h-4" aria-hidden="true" />
          Email Studio
        </a>
        {showDirectionsButton && (
          <a
            href={CONTACT_INFO.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 min-h-[44px] border border-champagne-gold text-on-surface px-5 py-3 font-label text-label-md uppercase transition-colors duration-state-change hover:bg-champagne-gold hover:text-on-accent"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            Get directions
          </a>
        )}
      </div>
    </div>
  );
}
