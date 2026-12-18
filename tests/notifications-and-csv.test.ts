import { describe, expect, it, vi } from "vitest";
import { buildEnquiriesCsv, escapeCsvCell } from "@/lib/enquiry-csv";

vi.mock("server-only", () => ({}));

describe("Enquiry CSV export", () => {
  it("neutralizes spreadsheet formula injection", () => {
    expect(escapeCsvCell("=CMD('calc')")).toBe(`"'=CMD('calc')"`);
    expect(escapeCsvCell("+918805637613")).toBe(`"'+918805637613"`);
    expect(escapeCsvCell("Vishrambag, Sangli")).toBe(`"Vishrambag, Sangli"`);
  });

  it("renders CSV rows with headers", () => {
    const csv = buildEnquiriesCsv([
      {
        reference: "SI-2026-0001",
        createdAt: "2026-12-18T10:00:00Z",
        name: "Sample Visitor",
        mobile: "+918805637613",
        whatsappNumber: "+918805637613",
        email: "sample@example.com",
        projectType: "Residential",
        location: "Sangli",
        budgetRange: "₹25–50 lakh",
        status: "new",
        priority: "normal",
        assigneeName: "Unassigned",
        nextFollowUpAt: "",
        lastContactedAt: "",
        requirements: "Bungalow architecture and interiors.",
      },
    ]);

    expect(csv).toContain('"Reference","Created At","Full Name"');
    expect(csv).toContain('"SI-2026-0001"');
  });
});

describe("Notification dry-run formatting and mock dispatch", () => {
  it("formats email and WhatsApp template payloads and completes dry-run without external network calls", async () => {
    const notifications = await import("@/lib/notifications");
    const sample = {
      id: "00000000-0000-0000-0000-000000000001",
      reference: "SI-2026-0001",
      name: "Sample Visitor",
      mobile: "+918805637613",
      whatsappNumber: "+918805637613",
      email: "sample@example.com",
      projectType: "Residential",
      location: "Sangli",
      budgetRange: "₹25–50 lakh",
      requirements: "Two-storey residential bungalow architecture and interiors.",
      createdAt: "2026-12-18T10:00:00Z",
    };

    const emailDoc = notifications.formatEnquiryEmailContent(sample);
    expect(emailDoc.subject).toContain("SI-2026-0001");
    expect(emailDoc.html).toContain("Sangli");

    const waBody = notifications.formatWhatsAppTemplateBody(sample);
    expect(waBody.type).toBe("template");
    expect(waBody.template.components[0]?.parameters).toHaveLength(7);

    const emailOutcome = await notifications.sendResendEmailNotification(sample, { dryRun: true });
    expect(emailOutcome.status).toBe("sent");
    expect(emailOutcome.dryRun).toBe(true);

    const waOutcome = await notifications.sendWhatsAppAdminNotification(sample, { dryRun: true });
    expect(waOutcome.status).toBe("sent");
    expect(waOutcome.dryRun).toBe(true);
  });
});
