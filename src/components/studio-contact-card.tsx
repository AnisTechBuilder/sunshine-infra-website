import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { STUDIO_CONTACT } from "@content/contact";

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
      <span className="font-label text-label-md uppercase text-on-surface">
        Studio Office
      </span>

      <div className="flex flex-col gap-4">
        {/* Address */}
        <div className="flex items-start gap-3">
          <MapPin className="w-4 h-4 text-antique-gold mt-1 shrink-0" aria-hidden="true" />
          <address className="not-italic font-body text-body-sm text-on-surface flex flex-col gap-0.5">
            <span>{STUDIO_CONTACT.addressLine1}</span>
            <span className="text-on-surface-variant">{STUDIO_CONTACT.addressLine2}</span>
            {STUDIO_CONTACT.pinCode ? (
              <span className="text-on-surface-variant">{STUDIO_CONTACT.pinCode}</span>
            ) : null}
          </address>
        </div>

        {/* Click-to-call Phone */}
        <div className="flex items-start gap-3">
          <Phone className="w-4 h-4 text-antique-gold mt-3 shrink-0" aria-hidden="true" />
          <div className="flex flex-col">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Phone
            </span>
            <a
              href={STUDIO_CONTACT.phoneHref}
              className="inline-flex items-center min-h-[44px] font-body text-body-md text-on-surface hover:text-antique-gold transition-colors tabular-nums"
            >
              {STUDIO_CONTACT.phone}
            </a>
          </div>
        </div>

        {/* WhatsApp */}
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
              href={STUDIO_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] font-body text-body-md text-on-surface hover:text-antique-gold transition-colors tabular-nums"
            >
              {STUDIO_CONTACT.whatsappDisplay}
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
              href={STUDIO_CONTACT.emailHref}
              className="inline-flex items-center min-h-[44px] font-body text-body-sm text-on-surface hover:text-antique-gold transition-colors underline decoration-champagne-gold/60 underline-offset-4 break-all"
            >
              {STUDIO_CONTACT.email}
            </a>
          </div>
        </div>

        {/* Office Hours — hidden cleanly until owner confirms published hours */}
        {showOfficeHours && STUDIO_CONTACT.officeHours ? (
          <div className="flex items-start gap-3">
            <Clock className="w-4 h-4 text-antique-gold mt-1 shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Office Hours
              </span>
              <p className="font-body text-body-sm text-on-surface mt-1">
                {STUDIO_CONTACT.officeHours}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="border-t border-outline-variant pt-5 flex flex-col gap-3">
        <a
          href={STUDIO_CONTACT.phoneHref}
          className="inline-flex items-center justify-center gap-2.5 min-h-[44px] bg-matte-black text-warm-ivory px-5 py-3 font-label text-label-md uppercase transition-colors duration-state-change hover:bg-champagne-gold hover:text-on-accent"
        >
          <Phone className="w-4 h-4" aria-hidden="true" />
          Call {STUDIO_CONTACT.phone}
        </a>
        <a
          href={STUDIO_CONTACT.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2.5 min-h-[44px] bg-champagne-gold text-on-accent px-5 py-3 font-label text-label-md uppercase transition-colors duration-state-change hover:bg-antique-gold"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          WhatsApp Studio
        </a>
        <a
          href={STUDIO_CONTACT.emailHref}
          className="inline-flex items-center justify-center gap-2.5 min-h-[44px] border border-matte-black text-on-surface px-5 py-3 font-label text-label-md uppercase transition-colors duration-state-change hover:bg-matte-black hover:text-warm-ivory"
        >
          <Mail className="w-4 h-4" aria-hidden="true" />
          Email Studio
        </a>
        {showDirectionsButton && (
          <a
            href={STUDIO_CONTACT.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 min-h-[44px] border border-champagne-gold text-on-surface px-5 py-3 font-label text-label-md uppercase transition-colors duration-state-change hover:bg-champagne-gold hover:text-on-accent"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            Get Directions
          </a>
        )}
      </div>
    </div>
  );
}
