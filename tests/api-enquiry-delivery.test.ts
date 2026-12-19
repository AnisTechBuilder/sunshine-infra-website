import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

interface MockState {
  insertedEnquiries: Record<string, unknown>[];
  updatedEnquiries: { id: string; patch: Record<string, unknown> }[];
  fetchCalls: { url: string; body: Record<string, unknown> }[];
}

const mockState: MockState = {
  insertedEnquiries: [],
  updatedEnquiries: [],
  fetchCalls: [],
};

vi.mock("@/lib/supabase-server", () => ({
  getSupabaseAdminClient: () => ({
    from: (table: string) => {
      if (table === "enquiries") {
        return {
          insert: (row: Record<string, unknown>) => {
            const id = `00000000-0000-0000-0000-00000000000${mockState.insertedEnquiries.length + 1}`;
            const saved = {
              id,
              reference: `SI-2026-000${mockState.insertedEnquiries.length + 1}`,
              created_at: "2026-12-19T06:15:00.000Z",
              status: "new",
              ...row,
            };
            mockState.insertedEnquiries.push(saved);
            return {
              select: () => ({
                single: async () => ({ data: saved, error: null }),
              }),
            };
          },
          update: (patch: Record<string, unknown>) => ({
            eq: async (_col: string, id: string) => {
              mockState.updatedEnquiries.push({ id, patch });
              return { error: null };
            },
          }),
        };
      }

      if (table === "enquiry_notifications") {
        return {
          insert: async () => ({ error: null }),
          select: () => ({
            eq: () => ({
              eq: () => ({
                maybeSingle: async () => ({ data: { status: "pending", attempts: 0 } }),
              }),
            }),
          }),
          update: () => ({
            eq: () => ({
              eq: async () => ({ error: null }),
            }),
          }),
        };
      }

      return {};
    },
  }),
}));

function buildRequest(body: unknown, ip: string): NextRequest {
  return new NextRequest("http://localhost:3000/api/enquiry", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/enquiry delivery & validation", () => {
  const originalEnv = { ...process.env };
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    mockState.insertedEnquiries = [];
    mockState.updatedEnquiries = [];
    mockState.fetchCalls = [];
    process.env = { ...originalEnv };
    delete process.env.NOTIFICATION_DRY_RUN;
    delete process.env.RESEND_API_KEY;
    delete process.env.MAIL_FROM;
    delete process.env.EMAIL_FROM;
    delete process.env.WHATSAPP_TOKEN;
    delete process.env.WHATSAPP_ACCESS_TOKEN;
    delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    delete process.env.WHATSAPP_TO;
    delete process.env.WHATSAPP_ADMIN_RECIPIENT;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    globalThis.fetch = originalFetch;
  });

  it("1. Valid submission saves row, emails sunshineinfra10@gmail.com with reply_to, and records whatsapp not_configured", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.MAIL_FROM = "enquiries@sunshineinfra.com";

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {};
      mockState.fetchCalls.push({ url: String(input), body });
      return new Response(JSON.stringify({ id: "resend_msg_123" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch;

    const { POST } = await import("@/app/api/enquiry/route");
    const response = await POST(
      buildRequest(
        {
          name: "  Rohan Patil  ",
          phone: "+91 98230 12345",
          email: "rohan@example.com",
          service: "Residential",
          location: "Vishrambag, Sangli",
          budgetRange: "₹25–50 lakh",
          message: "Looking for turnkey architecture and residential villa construction.",
          sourcePage: "/#inquiry",
          consent: true,
          hp_reference: "",
        },
        "198.51.100.10"
      )
    );

    const json = (await response.json()) as Record<string, unknown>;
    expect(response.status).toBe(201);
    expect(json.ok).toBe(true);
    expect(json.emailStatus).toBe("sent");
    expect(json.whatsappStatus).toBe("not_configured");
    expect(mockState.insertedEnquiries).toHaveLength(1);
    expect(mockState.insertedEnquiries[0]?.source_page).toBe("/#inquiry");
    expect(mockState.fetchCalls).toHaveLength(1);
    expect(mockState.fetchCalls[0]?.url).toBe("https://api.resend.com/emails");
    expect(mockState.fetchCalls[0]?.body.to).toEqual(["sunshineinfra10@gmail.com"]);
    expect(mockState.fetchCalls[0]?.body.reply_to).toBe("rohan@example.com");
    expect(mockState.updatedEnquiries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ patch: { email_status: "sent" } }),
        expect.objectContaining({ patch: { whatsapp_status: "not_configured" } }),
      ])
    );
  });

  it("2. Empty submission fails validation with 400 and does not touch database or mailers", async () => {
    const { POST } = await import("@/app/api/enquiry/route");
    const response = await POST(buildRequest({}, "198.51.100.11"));
    const json = (await response.json()) as {
      ok: boolean;
      code: string;
      fieldErrors?: Record<string, string>;
    };

    expect(response.status).toBe(400);
    expect(json.ok).toBe(false);
    expect(json.code).toBe("VALIDATION_ERROR");
    expect(json.fieldErrors?.name).toBeTruthy();
    expect(json.fieldErrors?.phone).toBeTruthy();
    expect(json.fieldErrors?.message).toBeTruthy();
    expect(mockState.insertedEnquiries).toHaveLength(0);
    expect(mockState.fetchCalls).toHaveLength(0);
  });

  it("3. Honeypot submission rejects bot silently with 200 and performs zero DB or network writes", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.MAIL_FROM = "enquiries@sunshineinfra.com";

    const { POST } = await import("@/app/api/enquiry/route");
    const response = await POST(
      buildRequest(
        {
          name: "Spam Bot",
          phone: "+91 98765 43210",
          message: "Automated SEO spam message over twenty characters.",
          hp_reference: "https://spam.invalid",
        },
        "198.51.100.12"
      )
    );

    const json = (await response.json()) as Record<string, unknown>;
    expect(response.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(mockState.insertedEnquiries).toHaveLength(0);
    expect(mockState.fetchCalls).toHaveLength(0);
  });

  it("4. Run with email key removed saves row with not_configured statuses and returns honest error", async () => {
    const { POST } = await import("@/app/api/enquiry/route");
    const response = await POST(
      buildRequest(
        {
          name: "Test Fallback Visitor",
          phone: "+91 98230 54321",
          message: "Testing enquiry saving when automated email and WhatsApp keys are missing.",
          sourcePage: "/contact",
        },
        "198.51.100.13"
      )
    );

    const json = (await response.json()) as Record<string, unknown>;
    expect(response.status).toBe(502);
    expect(json.ok).toBe(false);
    expect(json.saved).toBe(true);
    expect(json.emailStatus).toBe("not_configured");
    expect(json.whatsappStatus).toBe("not_configured");
    expect(json.error).toBe(
      "Your enquiry was saved, but we could not send it automatically. Please use the WhatsApp or phone buttons below."
    );
    expect(mockState.insertedEnquiries).toHaveLength(1);
    expect(mockState.updatedEnquiries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ patch: { email_status: "not_configured" } }),
        expect.objectContaining({ patch: { whatsapp_status: "not_configured" } }),
      ])
    );
  });
});
