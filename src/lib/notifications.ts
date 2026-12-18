import "server-only";
import { getSiteBaseUrl } from "@/lib/site-url";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export interface EnquiryNotificationPayload {
  id: string;
  reference: string;
  name: string;
  mobile: string;
  whatsappNumber: string;
  email: string;
  projectType: string;
  location: string;
  budgetRange: string;
  requirements: string;
  createdAt: string;
}

export interface DispatchOutcome {
  channel: "dashboard" | "email" | "whatsapp";
  status: "sent" | "failed";
  providerMessageId: string | null;
  error: string | null;
  dryRun?: boolean;
}

function isDryRunEnabled(override?: boolean): boolean {
  if (override) return true;
  return (
    process.env.NOTIFICATION_DRY_RUN === "true" ||
    process.env.NODE_ENV === "test"
  );
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatEnquiryEmailContent(enquiry: EnquiryNotificationPayload) {
  const portalUrl = `${getSiteBaseUrl()}/portal/enquiries?id=${encodeURIComponent(enquiry.id)}`;
  const subject = `[SUNSHINE INFRA] New Enquiry ${enquiry.reference} – ${enquiry.projectType} (${enquiry.location})`;

  const text = [
    `New Website Project Enquiry: ${enquiry.reference}`,
    `---------------------------------------------------`,
    `Full Name: ${enquiry.name}`,
    `Mobile: ${enquiry.mobile}`,
    `WhatsApp: ${enquiry.whatsappNumber}`,
    `Email: ${enquiry.email}`,
    `Project Type: ${enquiry.projectType}`,
    `Location: ${enquiry.location}`,
    `Budget Range: ${enquiry.budgetRange}`,
    ``,
    `Requirements:`,
    enquiry.requirements,
    ``,
    `Open in Dashboard: ${portalUrl}`,
  ].join("\n");

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; background:#F4F0E8; color:#242321; padding:24px;">
      <div style="max-width:620px; margin:0 auto; background:#ffffff; border:1px solid #DED2C0; border-top:4px solid #B99A64; padding:24px;">
        <p style="font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:#A88650; margin:0 0 8px;">SUNSHINE INFRA – Saad Nadaf Architects</p>
        <h1 style="font-size:22px; margin:0 0 16px;">New Enquiry ${escapeHtml(enquiry.reference)}</h1>
        <table style="width:100%; border-collapse:collapse; font-size:14px;">
          <tr><td style="padding:6px 0; color:#77716A; width:140px;">Name</td><td style="padding:6px 0;"><strong>${escapeHtml(enquiry.name)}</strong></td></tr>
          <tr><td style="padding:6px 0; color:#77716A;">Mobile</td><td style="padding:6px 0;">${escapeHtml(enquiry.mobile)}</td></tr>
          <tr><td style="padding:6px 0; color:#77716A;">WhatsApp</td><td style="padding:6px 0;">${escapeHtml(enquiry.whatsappNumber)}</td></tr>
          <tr><td style="padding:6px 0; color:#77716A;">Email</td><td style="padding:6px 0;">${escapeHtml(enquiry.email)}</td></tr>
          <tr><td style="padding:6px 0; color:#77716A;">Project Type</td><td style="padding:6px 0;">${escapeHtml(enquiry.projectType)}</td></tr>
          <tr><td style="padding:6px 0; color:#77716A;">Location</td><td style="padding:6px 0;">${escapeHtml(enquiry.location)}</td></tr>
          <tr><td style="padding:6px 0; color:#77716A;">Budget Range</td><td style="padding:6px 0;">${escapeHtml(enquiry.budgetRange)}</td></tr>
        </table>
        <div style="margin-top:16px; padding:12px; background:#F4F0E8; border:1px solid #DED2C0;">
          <p style="margin:0 0 6px; font-size:11px; text-transform:uppercase; letter-spacing:0.1em; color:#77716A;">Requirements</p>
          <p style="margin:0; white-space:pre-line; font-size:14px;">${escapeHtml(enquiry.requirements)}</p>
        </div>
        <p style="margin:20px 0 0;">
          <a href="${escapeHtml(portalUrl)}" style="display:inline-block; background:#242321; color:#F4F0E8; text-decoration:none; padding:12px 20px; font-size:12px; letter-spacing:0.1em; text-transform:uppercase;">Review in Portal Dashboard</a>
        </p>
      </div>
    </div>
  `.trim();

  return { subject, text, html };
}

export function formatWhatsAppTemplateBody(enquiry: EnquiryNotificationPayload) {
  const recipient = (process.env.WHATSAPP_ADMIN_RECIPIENT ?? "").replace(/[^\d]/g, "");
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME?.trim() || "new_enquiry_alert";

  return {
    messaging_product: "whatsapp",
    to: recipient,
    type: "template",
    template: {
      name: templateName,
      language: { code: "en" },
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: enquiry.name },
            { type: "text", text: enquiry.mobile },
            { type: "text", text: enquiry.projectType },
            { type: "text", text: enquiry.location },
            { type: "text", text: enquiry.budgetRange },
            { type: "text", text: enquiry.reference },
            { type: "text", text: "Please check the portal dashboard for full enquiry details." },
          ],
        },
      ],
    },
  };
}

async function fetchWithRetry(
  url: string,
  init: RequestInit,
  maxRetries = 2
): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, init);
      if (response.status >= 500 || response.status === 429) {
        if (attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
          continue;
        }
      }
      return response;
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Network dispatch failed");
}

export async function sendResendEmailNotification(
  enquiry: EnquiryNotificationPayload,
  options?: { dryRun?: boolean; overrideRecipient?: string; subjectPrefix?: string }
): Promise<DispatchOutcome> {
  if (isDryRunEnabled(options?.dryRun)) {
    return {
      channel: "email",
      status: "sent",
      providerMessageId: `dryrun-email-${enquiry.reference}`,
      error: null,
      dryRun: true,
    };
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  const to = options?.overrideRecipient?.trim() || process.env.ENQUIRY_NOTIFICATION_EMAIL?.trim();

  if (!apiKey || !from || !to) {
    return {
      channel: "email",
      status: "failed",
      providerMessageId: null,
      error: "Email notification credentials (RESEND_API_KEY, EMAIL_FROM, ENQUIRY_NOTIFICATION_EMAIL) are not configured.",
    };
  }

  const { subject, html, text } = formatEnquiryEmailContent(enquiry);

  try {
    const response = await fetchWithRetry("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: options?.subjectPrefix ? `${options.subjectPrefix} ${subject}` : subject,
        html,
        text,
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      error?: { message?: string };
    };

    if (!response.ok || !data.id) {
      return {
        channel: "email",
        status: "failed",
        providerMessageId: null,
        error: data.message ?? data.error?.message ?? `Resend HTTP ${response.status}`,
      };
    }

    return {
      channel: "email",
      status: "sent",
      providerMessageId: data.id,
      error: null,
    };
  } catch (err) {
    return {
      channel: "email",
      status: "failed",
      providerMessageId: null,
      error: err instanceof Error ? err.message : "Failed to call Resend API.",
    };
  }
}

export async function sendWhatsAppAdminNotification(
  enquiry: EnquiryNotificationPayload,
  options?: { dryRun?: boolean }
): Promise<DispatchOutcome> {
  if (isDryRunEnabled(options?.dryRun)) {
    return {
      channel: "whatsapp",
      status: "sent",
      providerMessageId: `dryrun-wa-${enquiry.reference}`,
      error: null,
      dryRun: true,
    };
  }

  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const recipient = (process.env.WHATSAPP_ADMIN_RECIPIENT ?? "").replace(/[^\d]/g, "");

  if (!token || !phoneNumberId || !recipient) {
    return {
      channel: "whatsapp",
      status: "failed",
      providerMessageId: null,
      error:
        "WhatsApp Business Cloud credentials (WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ADMIN_RECIPIENT) are not configured.",
    };
  }

  const payload = formatWhatsAppTemplateBody(enquiry);

  try {
    const response = await fetchWithRetry(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const data = (await response.json().catch(() => ({}))) as {
      messages?: { id?: string }[];
      error?: { message?: string };
    };

    const msgId = data.messages?.[0]?.id;
    if (!response.ok || !msgId) {
      return {
        channel: "whatsapp",
        status: "failed",
        providerMessageId: null,
        error: data.error?.message ?? `WhatsApp Cloud API HTTP ${response.status}`,
      };
    }

    return {
      channel: "whatsapp",
      status: "sent",
      providerMessageId: msgId,
      error: null,
    };
  } catch (err) {
    return {
      channel: "whatsapp",
      status: "failed",
      providerMessageId: null,
      error: err instanceof Error ? err.message : "Failed to call WhatsApp Cloud API.",
    };
  }
}

export async function dispatchAndRecordEnquiryNotifications(
  enquiry: EnquiryNotificationPayload,
  channels: readonly ("email" | "whatsapp")[] = ["email", "whatsapp"]
): Promise<DispatchOutcome[]> {
  const admin = getSupabaseAdminClient();
  const outcomes: DispatchOutcome[] = [];

  for (const channel of channels) {
    if (admin) {
      // Idempotency guard: never dispatch a channel already recorded as 'sent'
      const { data: existing } = await admin
        .from("enquiry_notifications")
        .select("status, attempts, provider_message_id")
        .eq("enquiry_id", enquiry.id)
        .eq("channel", channel)
        .maybeSingle();

      if (existing?.status === "sent") {
        outcomes.push({
          channel,
          status: "sent",
          providerMessageId: existing.provider_message_id ?? null,
          error: null,
        });
        continue;
      }

      const result =
        channel === "email"
          ? await sendResendEmailNotification(enquiry)
          : await sendWhatsAppAdminNotification(enquiry);

      await admin
        .from("enquiry_notifications")
        .update({
          status: result.status,
          attempts: Number(existing?.attempts ?? 0) + 1,
          provider_message_id: result.providerMessageId,
          error: result.error,
          sent_at: result.status === "sent" ? new Date().toISOString() : null,
        })
        .eq("enquiry_id", enquiry.id)
        .eq("channel", channel);

      outcomes.push(result);
    }
  }

  return outcomes;
}
