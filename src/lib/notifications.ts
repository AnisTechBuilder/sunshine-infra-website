import "server-only";
import { getSiteBaseUrl } from "@/lib/site-url";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export type ChannelDeliveryStatus = "sent" | "failed" | "not_configured";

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
  sourcePage?: string;
  createdAt: string;
}

export interface DispatchOutcome {
  channel: "dashboard" | "email" | "whatsapp";
  status: ChannelDeliveryStatus;
  providerMessageId: string | null;
  error: string | null;
  dryRun?: boolean;
}

const STUDIO_PRIMARY_EMAIL = "sunshineinfra10@gmail.com";

function isDryRunEnabled(override?: boolean): boolean {
  if (override === true) return true;
  return process.env.NOTIFICATION_DRY_RUN === "true";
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
  const locationLabel = enquiry.location || "Not specified";
  const subject = `[SUNSHINE INFRA] New Enquiry ${enquiry.reference} – ${enquiry.projectType} (${locationLabel})`;
  const submittedAt = new Date(enquiry.createdAt).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const text = [
    `New Website Project Enquiry: ${enquiry.reference}`,
    `Submitted At: ${submittedAt} IST`,
    `Source Page: ${enquiry.sourcePage || "/"}`,
    `---------------------------------------------------`,
    `Full Name: ${enquiry.name}`,
    `Phone: ${enquiry.mobile}`,
    `WhatsApp: ${enquiry.whatsappNumber}`,
    `Visitor Email: ${enquiry.email || "Not provided"}`,
    `Project Type: ${enquiry.projectType}`,
    `Location: ${locationLabel}`,
    `Budget Range: ${enquiry.budgetRange}`,
    ``,
    `Message / Requirements:`,
    enquiry.requirements,
    ``,
    `Open in Dashboard: ${portalUrl}`,
  ].join("\n");

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; background:#F4F0E8; color:#242321; padding:24px;">
      <div style="max-width:620px; margin:0 auto; background:#ffffff; border:1px solid #DED2C0; border-top:4px solid #B99A64; padding:24px;">
        <p style="font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:#A88650; margin:0 0 8px;">SUNSHINE INFRA – Saad Nadaf Architects</p>
        <h1 style="font-size:22px; margin:0 0 6px;">New Enquiry ${escapeHtml(enquiry.reference)}</h1>
        <p style="font-size:12px; color:#77716A; margin:0 0 18px;">Submitted ${escapeHtml(submittedAt)} IST · Source: ${escapeHtml(enquiry.sourcePage || "/")}</p>
        <table style="width:100%; border-collapse:collapse; font-size:14px;">
          <tr><td style="padding:6px 0; color:#77716A; width:140px;">Name</td><td style="padding:6px 0;"><strong>${escapeHtml(enquiry.name)}</strong></td></tr>
          <tr><td style="padding:6px 0; color:#77716A;">Phone</td><td style="padding:6px 0;">${escapeHtml(enquiry.mobile)}</td></tr>
          <tr><td style="padding:6px 0; color:#77716A;">WhatsApp</td><td style="padding:6px 0;">${escapeHtml(enquiry.whatsappNumber)}</td></tr>
          <tr><td style="padding:6px 0; color:#77716A;">Email</td><td style="padding:6px 0;">${escapeHtml(enquiry.email || "Not provided")}</td></tr>
          <tr><td style="padding:6px 0; color:#77716A;">Project Type</td><td style="padding:6px 0;">${escapeHtml(enquiry.projectType)}</td></tr>
          <tr><td style="padding:6px 0; color:#77716A;">Location</td><td style="padding:6px 0;">${escapeHtml(locationLabel)}</td></tr>
          <tr><td style="padding:6px 0; color:#77716A;">Budget Range</td><td style="padding:6px 0;">${escapeHtml(enquiry.budgetRange)}</td></tr>
        </table>
        <div style="margin-top:16px; padding:12px; background:#F4F0E8; border:1px solid #DED2C0;">
          <p style="margin:0 0 6px; font-size:11px; text-transform:uppercase; letter-spacing:0.1em; color:#77716A;">Message / Requirements</p>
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
  const rawRecipient =
    process.env.WHATSAPP_TO?.trim() ||
    process.env.WHATSAPP_ADMIN_RECIPIENT?.trim() ||
    "918805637613";
  const recipient = rawRecipient.replace(/[^\d]/g, "");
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
            { type: "text", text: enquiry.location || "Not specified" },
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
  maxRetries = 1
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
  const from = process.env.MAIL_FROM?.trim() || process.env.EMAIL_FROM?.trim();
  const to =
    options?.overrideRecipient?.trim() ||
    process.env.ENQUIRY_NOTIFICATION_EMAIL?.trim() ||
    STUDIO_PRIMARY_EMAIL;

  if (!apiKey || !from) {
    return {
      channel: "email",
      status: "not_configured",
      providerMessageId: null,
      error: "Email delivery is not configured (RESEND_API_KEY or MAIL_FROM missing).",
    };
  }

  const { subject, html, text } = formatEnquiryEmailContent(enquiry);
  const requestPayload: Record<string, unknown> = {
    from,
    to: [to],
    subject: options?.subjectPrefix ? `${options.subjectPrefix} ${subject}` : subject,
    html,
    text,
  };
  if (enquiry.email && enquiry.email.trim().length > 0) {
    requestPayload.reply_to = enquiry.email.trim();
  }

  try {
    const response = await fetchWithRetry("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestPayload),
    });

    const data = (await response.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      error?: { message?: string };
    };

    if (!response.ok || !data.id) {
      const reason = data.message ?? data.error?.message ?? `Resend HTTP ${response.status}`;
      console.error(`[enquiry:${enquiry.id}] Email delivery failed: ${reason}`);
      return {
        channel: "email",
        status: "failed",
        providerMessageId: null,
        error: reason,
      };
    }

    return {
      channel: "email",
      status: "sent",
      providerMessageId: data.id,
      error: null,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Failed to call Resend API.";
    console.error(`[enquiry:${enquiry.id}] Email delivery exception: ${reason}`);
    return {
      channel: "email",
      status: "failed",
      providerMessageId: null,
      error: reason,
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

  const token =
    process.env.WHATSAPP_TOKEN?.trim() || process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const rawRecipient =
    process.env.WHATSAPP_TO?.trim() || process.env.WHATSAPP_ADMIN_RECIPIENT?.trim();
  const recipient = (rawRecipient ?? "").replace(/[^\d]/g, "");

  if (!token || !phoneNumberId || !recipient) {
    return {
      channel: "whatsapp",
      status: "not_configured",
      providerMessageId: null,
      error:
        "WhatsApp Business Cloud API is not configured (WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, or WHATSAPP_TO missing).",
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
      const reason = data.error?.message ?? `WhatsApp Cloud API HTTP ${response.status}`;
      console.error(`[enquiry:${enquiry.id}] WhatsApp delivery failed: ${reason}`);
      return {
        channel: "whatsapp",
        status: "failed",
        providerMessageId: null,
        error: reason,
      };
    }

    return {
      channel: "whatsapp",
      status: "sent",
      providerMessageId: msgId,
      error: null,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Failed to call WhatsApp Cloud API.";
    console.error(`[enquiry:${enquiry.id}] WhatsApp delivery exception: ${reason}`);
    return {
      channel: "whatsapp",
      status: "failed",
      providerMessageId: null,
      error: reason,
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

      const dbStatus = result.status === "sent" ? "sent" : "failed";

      await admin
        .from("enquiry_notifications")
        .update({
          status: dbStatus,
          attempts: Number(existing?.attempts ?? 0) + 1,
          provider_message_id: result.providerMessageId,
          error: result.error,
          sent_at: result.status === "sent" ? new Date().toISOString() : null,
        })
        .eq("enquiry_id", enquiry.id)
        .eq("channel", channel);

      if (channel === "email") {
        await admin
          .from("enquiries")
          .update({ email_status: result.status })
          .eq("id", enquiry.id);
      } else {
        await admin
          .from("enquiries")
          .update({ whatsapp_status: result.status })
          .eq("id", enquiry.id);
      }

      outcomes.push(result);
    }
  }

  return outcomes;
}
