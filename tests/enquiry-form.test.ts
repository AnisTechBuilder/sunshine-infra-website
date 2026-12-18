import { describe, expect, it } from "vitest";
import { enquiryPayloadSchema, normalizePhone } from "@/lib/enquiry-schema";
import { checkEnquiryRateLimit } from "@/lib/rate-limit";

const VALID_BASE = {
  name: "Test Visitor",
  phone: "+91 88056 37613",
  whatsappNumber: "+91 88056 37613",
  email: "visitor@example.com",
  service: "Residential" as const,
  location: "Vishrambag, Sangli",
  budgetRange: "₹25–50 lakh" as const,
  message: "Looking for 2-storey residential planning and civil turnkey execution.",
  consent: true as const,
  hp_reference: "",
};

describe("Enquiry form schema (Phase B)", () => {
  it("normalizes and validates +91 mobile and WhatsApp numbers", () => {
    expect(normalizePhone("+91 88056 37613")).toBe("+918805637613");
    expect(enquiryPayloadSchema.safeParse(VALID_BASE).success).toBe(true);

    const badMobile = enquiryPayloadSchema.safeParse({ ...VALID_BASE, phone: "8805637613" });
    expect(badMobile.success).toBe(false);

    const badWhatsApp = enquiryPayloadSchema.safeParse({
      ...VALID_BASE,
      whatsappNumber: "+44 1234 567890",
    });
    expect(badWhatsApp.success).toBe(false);
  });

  it("requires email, location, budget range, and 20-2000 char requirements", () => {
    expect(enquiryPayloadSchema.safeParse({ ...VALID_BASE, email: "" }).success).toBe(false);
    expect(enquiryPayloadSchema.safeParse({ ...VALID_BASE, location: "" }).success).toBe(false);
    expect(enquiryPayloadSchema.safeParse({ ...VALID_BASE, budgetRange: "" }).success).toBe(false);
    expect(enquiryPayloadSchema.safeParse({ ...VALID_BASE, message: "Too short" }).success).toBe(
      false
    );
    expect(
      enquiryPayloadSchema.safeParse({ ...VALID_BASE, message: "a".repeat(2001) }).success
    ).toBe(false);
  });

  it("requires consent checkbox", () => {
    const missingConsent = enquiryPayloadSchema.safeParse({
      ...VALID_BASE,
      consent: false,
    });
    expect(missingConsent.success).toBe(false);
  });

  it("enforces IP rate limit after 5 requests in window", () => {
    const ip = `test-ip-b-${Date.now()}`;
    for (let i = 0; i < 5; i++) {
      expect(checkEnquiryRateLimit(ip).allowed).toBe(true);
    }
    const blocked = checkEnquiryRateLimit(ip);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });
});
