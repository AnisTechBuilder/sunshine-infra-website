import { ExternalLink, MapPin } from "lucide-react";
import { STUDIO_CONTACT } from "@content/contact";

interface GoogleMapEmbedProps {
  compact?: boolean;
}

/**
 * Visible Google Map and Directions panel displaying the studio location,
 * interactive map embed, and a direct Google Maps directions link.
 */
export function GoogleMapEmbed({ compact = false }: GoogleMapEmbedProps) {
  if (!STUDIO_CONTACT.showMapEmbed || !STUDIO_CONTACT.googleMapsEmbedUrl) {
    return null;
  }

  return (
    <div className="border border-outline-variant bg-warm-ivory overflow-hidden flex flex-col">
      <div className="px-5 py-4 border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-2.5 min-w-0">
          <MapPin className="w-4 h-4 text-antique-gold shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-label text-label-sm uppercase text-on-surface">
              Studio Location Map
            </p>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              {STUDIO_CONTACT.fullAddressSingleLine}
            </p>
          </div>
        </div>
        <a
          href={STUDIO_CONTACT.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="self-start sm:self-auto shrink-0 inline-flex items-center gap-1.5 min-h-[44px] border border-champagne-gold px-3.5 py-2 font-label text-label-sm uppercase text-on-surface hover:bg-champagne-gold hover:text-on-accent transition-colors duration-state-change"
        >
          <span>Get Directions</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className={compact ? "aspect-[16/10] w-full bg-sand-linen" : "aspect-[4/3] w-full bg-sand-linen"}>
        <iframe
          src={STUDIO_CONTACT.googleMapsEmbedUrl}
          title="SUNSHINE INFRA studio location on Google Maps"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full border-0"
          allowFullScreen
        />
      </div>
    </div>
  );
}
