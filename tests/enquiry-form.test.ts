import { describe, expect, it } from "vitest";
import { enquiryApiSchema, enquiryPayloadSchema, normalizePhone } from "@/lib/enquiry-schema";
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
  sourcePage: "/",
  hp_reference: "",
};

describe("Enquiry form schema (Task 2)", () => {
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

  it("allows optional email while validating format when provided", () => {
    expect(enquiryPayloadSchema.safeParse({ ...VALID_BASE, email: "" }).success).toBe(true);
    expect(enquiryPayloadSchema.safeParse({ ...VALID_BASE, email: "bad-email" }).success).toBe(
      false
    );
  });

  it("requires name, phone, location, budget range, and 20-2000 char message on UI", () => {
    expect(enquiryPayloadSchema.safeParse({ ...VALID_BASE, location: "" }).success).toBe(false);
    expect(enquiryPayloadSchema.safeParse({ ...VALID_BASE, budgetRange: "" }).success).toBe(false);
    expect(enquiryPayloadSchema.safeParse({ ...VALID_BASE, message: "Too short" }).success).toBe(
      false
    );
    expect(
      enquiryPayloadSchema.safeParse({ ...VALID_BASE, message: "a".repeat(2001) }).success
    ).toBe(false);
    expect(enquiryApiSchema.safeParse({ name: "Visitor", phone: "+91 88056 37613", message: "Minimal valid project enquiry description." }).success).toBe(true);
  });

  it("requires consent checkbox on UI", () => {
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
