import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { buildEnquiryWhatsAppMessage, buildEnquiryWhatsAppUrl } from "@/lib/whatsapp-link";

vi.mock("server-only", () => ({}));

interface MockDbBehavior {
  failInsert?: boolean;
  unconfigured?: boolean;
}

const dbBehavior: MockDbBehavior = {};
const insertedRows: Record<string, unknown>[] = [];

vi.mock("@/lib/supabase-server", () => ({
  getSupabaseAdminClient: () => {
    if (dbBehavior.unconfigured) return null;
    return {
      from: (table: string) => {
        if (table === "enquiries") {
          return {
            insert: (row: Record<string, unknown>) => {
              if (dbBehavior.failInsert) {
                return {
                  select: () => ({
                    single: async () => ({
                      data: null,
                      error: { code: "PGRST_ERR", message: "Simulated insert error" },
                    }),
                  }),
                };
              }
              const saved = {
                id: `12345678-0000-0000-0000-00000000000${insertedRows.length + 1}`,
                created_at: "2026-12-19T07:30:00.000Z",
                status: "new",
                ...row,
              };
              insertedRows.push(saved);
              return {
                select: () => ({
                  single: async () => ({ data: saved, error: null }),
                }),
              };
            },
          };
        }
        return {};
      },
    };
  },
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

describe("POST /api/enquiry (Supabase save + WhatsApp URL)", () => {
  afterEach(() => {
    dbBehavior.failInsert = false;
    dbBehavior.unconfigured = false;
    insertedRows.length = 0;
  });

  it("1. Valid submission saves exact migration columns without email_status and returns ordered WhatsApp URL", async () => {
    const { POST } = await import("@/app/api/enquiry/route");
    const response = await POST(
      buildRequest(
        {
          name: "  José اختبار  ",
          phone: "+91 98230 12345",
          email: "jose@example.com",
          message: "Villa plan مع واجهة حجرية & café terrace",
          sourcePage: "/contact",
        },
        "198.51.100.30"
      )
    );

    const json = (await response.json()) as {
      ok: boolean;
      saved: boolean;
      reference: string;
      whatsappUrl: string;
      email_status?: unknown;
      whatsapp_status?: unknown;
    };

    expect(response.status).toBe(201);
    expect(json.ok).toBe(true);
    expect(json.saved).toBe(true);
    expect(json.reference).toBe("SI-12345678");
    expect(json).not.toHaveProperty("email_status");
    expect(json).not.toHaveProperty("whatsapp_status");
    expect(insertedRows).toHaveLength(1);
    expect(insertedRows[0]).not.toHaveProperty("email_status");
    expect(insertedRows[0]).not.toHaveProperty("whatsapp_status");
    expect(insertedRows[0]).not.toHaveProperty("mobile");
    expect(insertedRows[0]?.source_page).toBe("/contact");

    // Verify WhatsApp URL format, number, order, and exact decoding (including Arabic & accented characters)
    expect(json.whatsappUrl.startsWith("https://wa.me/918805637613?text=")).toBe(true);
    const decoded = decodeURIComponent(json.whatsappUrl.split("?text=")[1] ?? "");
    const expected = buildEnquiryWhatsAppMessage({
      name: "José اختبار",
      phone: "+919823012345",
      email: "jose@example.com",
      message: "Villa plan مع واجهة حجرية & café terrace",
      submittedAt: "2026-12-19T07:30:00.000Z",
    });
    expect(decoded).toBe(expected);
    expect(decoded.indexOf("New website enquiry – SUNSHINE INFRA")).toBe(0);
    expect(decoded.indexOf("Name: José اختبار")).toBeGreaterThan(0);
    expect(decoded.indexOf("Phone: +919823012345")).toBeGreaterThan(
      decoded.indexOf("Name: José اختبار")
    );
    expect(decoded.indexOf("Email: jose@example.com")).toBeGreaterThan(
      decoded.indexOf("Phone: +919823012345")
    );
    expect(decoded.indexOf("Message: Villa plan مع واجهة حجرية & café terrace")).toBeGreaterThan(
      decoded.indexOf("Email: jose@example.com")
    );
    expect(decoded.indexOf("Submitted:")).toBeGreaterThan(
      decoded.indexOf("Message: Villa plan مع واجهة حجرية & café terrace")
    );
  });

  it("2. Empty submission returns 400 with field errors and zero DB writes", async () => {
    const { POST } = await import("@/app/api/enquiry/route");
    const response = await POST(buildRequest({}, "198.51.100.31"));
    const json = (await response.json()) as {
      ok: boolean;
      code: string;
      fieldErrors?: Record<string, string>;
      whatsappUrl?: string;
    };

    expect(response.status).toBe(400);
    expect(json.ok).toBe(false);
    expect(json.code).toBe("VALIDATION_ERROR");
    expect(json.fieldErrors?.name).toBeTruthy();
    expect(json.fieldErrors?.phone).toBeTruthy();
    expect(json.fieldErrors?.message).toBeTruthy();
    expect(json.whatsappUrl).toBeUndefined();
    expect(insertedRows).toHaveLength(0);
  });

  it("3. Honeypot submission rejects bot silently with 200 and performs zero DB writes", async () => {
    const { POST } = await import("@/app/api/enquiry/route");
    const response = await POST(
      buildRequest(
        {
          name: "Spam Bot",
          phone: "+91 98765 43210",
          message: "Bot spam submission",
          hp_reference: "https://bot.invalid",
        },
        "198.51.100.32"
      )
    );

    const json = (await response.json()) as { ok: boolean; whatsappUrl?: string };
    expect(response.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.whatsappUrl).toBeUndefined();
    expect(insertedRows).toHaveLength(0);
  });

  it("4. Supabase insert failure returns error message without WhatsApp URL", async () => {
    dbBehavior.failInsert = true;

    const { POST } = await import("@/app/api/enquiry/route");
    const response = await POST(
      buildRequest(
        {
          name: "Real Visitor",
          phone: "+91 98230 54321",
          message: "Live delivery test",
          sourcePage: "/contact",
        },
        "198.51.100.33"
      )
    );

    const json = (await response.json()) as { ok: boolean; error: string; whatsappUrl?: string };
    expect(response.status).toBe(500);
    expect(json.ok).toBe(false);
    expect(json.whatsappUrl).toBeUndefined();
    expect(json.error).toBe(
      "Sorry, we could not save your enquiry. Please call +91 880 663 7613 or try again."
    );
  });

  it("5. buildEnquiryWhatsAppUrl handles Unicode encoding cleanly without email line when email omitted", () => {
    const url = buildEnquiryWhatsAppUrl({
      name: "Saïd",
      phone: "+918805637613",
      email: "",
      message: "مرحبا تصميم منزل",
      submittedAt: "2026-12-19T07:30:00.000Z",
    });
    const decoded = decodeURIComponent(url.split("?text=")[1] ?? "");
    expect(decoded).not.toContain("Email:");
    expect(decoded).toContain("Name: Saïd");
    expect(decoded).toContain("Message: مرحبا تصميم منزل");
  });
});
