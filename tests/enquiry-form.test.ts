import { describe, expect, it } from "vitest";
import { enquiryPayloadSchema, normalizePhone } from "@/lib/enquiry-schema";
import { checkEnquiryRateLimit } from "@/lib/rate-limit";

describe("Enquiry form schema", () => {
  it("normalizes and validates +91 mobile numbers", () => {
    expect(normalizePhone("+91 88056 37613")).toBe("+918805637613");

    const ok = enquiryPayloadSchema.safeParse({
      name: "Test Visitor",
      phone: "+91 88056 37613",
      email: "visitor@example.com",
      service: "Residential",
      message: "Looking for 2-storey residential planning.",
      consent: true,
      hp_reference: "",
    });
    expect(ok.success).toBe(true);

    const badPhone = enquiryPayloadSchema.safeParse({
      name: "Test Visitor",
      phone: "8805637613",
      service: "Residential",
      consent: true,
    });
    expect(badPhone.success).toBe(false);
  });

  it("requires consent checkbox", () => {
    const missingConsent = enquiryPayloadSchema.safeParse({
      name: "Test Visitor",
      phone: "+91 88056 37613",
      service: "Commercial",
      consent: false,
    });
    expect(missingConsent.success).toBe(false);
  });

  it("enforces IP rate limit after 5 requests in window", () => {
    const ip = `test-ip-${Date.now()}`;
    for (let i = 0; i < 5; i++) {
      expect(checkEnquiryRateLimit(ip).allowed).toBe(true);
    }
    const blocked = checkEnquiryRateLimit(ip);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });
});
