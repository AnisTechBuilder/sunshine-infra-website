const STUDIO_PHONE_DISPLAY = "+91 880 663 7613";
const STUDIO_PHONE_HREF = "tel:+918806637613";
const STUDIO_WHATSAPP_DISPLAY = "+91 880 563 7613";
const STUDIO_WHATSAPP_URL = "https://wa.me/918805637613";
const STUDIO_EMAIL = "sunshineinfra10@gmail.com";
const STUDIO_ADDRESS_LINE_1 = "100ft Road, near Chetna Petrol Pump";
const STUDIO_ADDRESS_LINE_2 = "Mane Chowk, Sangli, Maharashtra";
const STUDIO_FULL_ADDRESS = `${STUDIO_ADDRESS_LINE_1}, ${STUDIO_ADDRESS_LINE_2}`;

export const STUDIO_CONTACT = {
  email: STUDIO_EMAIL,
  emailHref: `mailto:${STUDIO_EMAIL}`,
  phone: STUDIO_PHONE_DISPLAY,
  phoneHref: STUDIO_PHONE_HREF,
  phoneHint: "+91 XXXXX XXXXX",
  whatsappDisplay: STUDIO_WHATSAPP_DISPLAY,
  whatsappUrl: STUDIO_WHATSAPP_URL,
  addressLine1: STUDIO_ADDRESS_LINE_1,
  addressLine2: STUDIO_ADDRESS_LINE_2,
  /** Leave empty until owner confirms exact PIN code; hidden cleanly while empty */
  pinCode: "",
  addressLocality: "Sangli",
  addressRegion: "Maharashtra",
  addressCountry: "IN",
  fullAddressSingleLine: STUDIO_FULL_ADDRESS,
  directionsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    STUDIO_FULL_ADDRESS
  )}`,
  /** Leave empty until owner confirms published office hours; hidden cleanly while empty */
  officeHours: "",
  /** Visible Google Maps embed query for the verified Sangli studio address */
  showMapEmbed: true,
  googleMapsEmbedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(
    STUDIO_FULL_ADDRESS
  )}&t=&z=16&ie=UTF8&iwloc=&output=embed`,
  socialLinks: [
    { label: "WhatsApp", href: STUDIO_WHATSAPP_URL, platform: "whatsapp" as const },
    { label: "Email Studio", href: `mailto:${STUDIO_EMAIL}`, platform: "email" as const },
  ],
};
