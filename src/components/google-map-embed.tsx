import { STUDIO_CONTACT } from "@content/contact";

interface GoogleMapEmbedProps {
  compact?: boolean;
}

/**
 * Embedded Google Map component.
 * Renders cleanly when `showMapEmbed: true` and an official `googleMapsEmbedUrl`
 * is provided in `content/contact.ts`; remains hidden until confirmed.
 */
export function GoogleMapEmbed({ compact = false }: GoogleMapEmbedProps) {
  if (!STUDIO_CONTACT.showMapEmbed || !STUDIO_CONTACT.googleMapsEmbedUrl) {
    return null;
  }

  return (
    <div className="border border-outline-variant bg-warm-ivory overflow-hidden">
      <div className={compact ? "aspect-[16/9] w-full" : "aspect-[4/3] w-full"}>
        <iframe
          src={STUDIO_CONTACT.googleMapsEmbedUrl}
          title="SUNSHINE INFRA office location on Google Maps"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full border-0"
          allowFullScreen
        />
      </div>
    </div>
  );
}
