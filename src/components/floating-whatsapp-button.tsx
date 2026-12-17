import { MessageCircle } from "lucide-react";
import { CONTACT_INFO } from "@content/site-content";

export function FloatingWhatsappButton() {
  return (
    <a
      href={CONTACT_INFO.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-40 inline-flex items-center gap-2.5 min-h-[44px] px-4 py-3 bg-matte-black text-warm-ivory border border-champagne-gold shadow-md font-label text-label-sm uppercase transition-colors duration-state-change hover:bg-champagne-gold hover:text-on-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
    >
      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
