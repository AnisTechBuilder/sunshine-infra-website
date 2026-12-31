import { MessageCircle, Phone } from "lucide-react";
import { STUDIO_CONTACT } from "@content/contact";

/**
 * Sticky Call & WhatsApp bar shown on mobile viewports (`< 768px`).
 * Rendered at the bottom of the main content wrapper right above `<SiteFooter />`
 * using `sticky bottom-0`, so it stays accessible while scrolling and rests above
 * the footer without overlapping footer links or lower content.
 */
export function MobileStickyBar() {
  return (
    <div
      role="region"
      aria-label="Quick contact actions"
      className="md:hidden sticky bottom-0 z-40 bg-matte-black border-t border-champagne-gold/60 px-4 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.18)]"
    >
      <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
        <a
          href={STUDIO_CONTACT.phoneHref}
          aria-label={`Call studio at ${STUDIO_CONTACT.phone}`}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] bg-warm-ivory text-matte-black px-3 py-2 font-label text-label-sm uppercase transition-colors hover:bg-sand-beige"
        >
          <Phone className="w-4 h-4 text-antique-gold shrink-0" aria-hidden="true" />
          <span>Call</span>
        </a>
        <a
          href={STUDIO_CONTACT.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Message studio on WhatsApp at ${STUDIO_CONTACT.whatsappDisplay}`}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] bg-champagne-gold text-on-accent px-3 py-2 font-label text-label-sm uppercase transition-colors hover:bg-antique-gold"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
