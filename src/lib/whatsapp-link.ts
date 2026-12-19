export const WHATSAPP_COMPANY_DIGITS = "918805637613";

export interface WhatsAppEnquiryParams {
  name: string;
  phone: string;
  email?: string | null;
  message: string;
  submittedAt?: string | Date;
}

/**
 * Builds the exact ordered WhatsApp enquiry message:
 * 1. "New website enquiry – SUNSHINE INFRA"
 * 2. Name
 * 3. Phone
 * 4. Email (if given)
 * 5. Message
 * 6. Time submitted
 */
export function buildEnquiryWhatsAppMessage(params: WhatsAppEnquiryParams): string {
  const timestamp = params.submittedAt ? new Date(params.submittedAt) : new Date();
  const formattedTime = timestamp.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const lines = [
    "New website enquiry – SUNSHINE INFRA",
    `Name: ${params.name.trim()}`,
    `Phone: ${params.phone.trim()}`,
  ];

  if (params.email && params.email.trim().length > 0) {
    lines.push(`Email: ${params.email.trim()}`);
  }

  lines.push(`Message: ${params.message.trim()}`);
  lines.push(`Submitted: ${formattedTime} IST`);

  return lines.join("\n");
}

/**
 * Builds https://wa.me/918805637613?text=<URL-encoded message>.
 */
export function buildEnquiryWhatsAppUrl(params: WhatsAppEnquiryParams): string {
  const text = buildEnquiryWhatsAppMessage(params);
  return `https://wa.me/${WHATSAPP_COMPANY_DIGITS}?text=${encodeURIComponent(text)}`;
}
