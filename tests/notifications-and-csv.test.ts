import { describe, expect, it } from "vitest";
import { buildEnquiriesCsv, escapeCsvCell } from "@/lib/enquiry-csv";
import { buildEnquiryWhatsAppUrl } from "@/lib/whatsapp-link";

describe("Enquiry CSV export & WhatsApp link builder", () => {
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

  it("builds exact company WhatsApp redirect URL", () => {
    const url = buildEnquiryWhatsAppUrl({
      name: "TEST – delete after check",
      phone: "+919823012345",
      message: "Live delivery test",
      submittedAt: "2026-12-19T07:30:00.000Z",
    });
    expect(url.startsWith("https://wa.me/918805637613?text=")).toBe(true);
  });
});
