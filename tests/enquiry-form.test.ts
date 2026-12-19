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
  message: "Live delivery test",
  consent: true as const,
  sourcePage: "/",
  hp_reference: "",
};

describe("Enquiry form schema", () => {
  it("normalizes and validates +91 mobile numbers", () => {
    expect(normalizePhone("+91 88056 37613")).toBe("+918805637613");
    expect(enquiryPayloadSchema.safeParse(VALID_BASE).success).toBe(true);

    const badMobile = enquiryPayloadSchema.safeParse({ ...VALID_BASE, phone: "8805637613" });
    expect(badMobile.success).toBe(false);
  });

  it("allows optional email, project type, location, and budget range", () => {
    expect(
      enquiryPayloadSchema.safeParse({
        name: "Test Visitor",
        phone: "+91 88056 37613",
        message: "Live delivery test",
        consent: true,
      }).success
    ).toBe(true);

    expect(enquiryPayloadSchema.safeParse({ ...VALID_BASE, email: "bad-email" }).success).toBe(
      false
    );
  });

  it("requires name, phone, message >= 5 chars, and consent on UI", () => {
    expect(enquiryPayloadSchema.safeParse({ ...VALID_BASE, name: "" }).success).toBe(false);
    expect(enquiryPayloadSchema.safeParse({ ...VALID_BASE, message: "Hi" }).success).toBe(false);
    expect(enquiryPayloadSchema.safeParse({ ...VALID_BASE, consent: false }).success).toBe(false);
    expect(
      enquiryApiSchema.safeParse({
        name: "Visitor",
        phone: "+91 88056 37613",
        message: "Live delivery test",
      }).success
    ).toBe(true);
  });

  it("enforces IP rate limit after 5 requests in window", () => {
    const ip = `test-ip-wa-${Date.now()}`;
    for (let i = 0; i < 5; i++) {
      expect(checkEnquiryRateLimit(ip).allowed).toBe(true);
    }
    const blocked = checkEnquiryRateLimit(ip);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });
});
