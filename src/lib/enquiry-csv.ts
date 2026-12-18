export interface EnquiryCsvRow {
  reference: string;
  createdAt: string;
  name: string;
  mobile: string;
  whatsappNumber: string;
  email: string;
  projectType: string;
  location: string;
  budgetRange: string;
  status: string;
  priority: string;
  assigneeName: string;
  nextFollowUpAt: string;
  lastContactedAt: string;
  requirements: string;
}

/**
 * Neutralizes spreadsheet formula injection (CSV/Excel cells starting with =, +, -, @)
 * and quotes RFC 4180 CSV values safely.
 */
export function escapeCsvCell(raw: string | null | undefined): string {
  const str = String(raw ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildEnquiriesCsv(rows: EnquiryCsvRow[]): string {
  const headers = [
    "Reference",
    "Created At",
    "Full Name",
    "Mobile",
    "WhatsApp",
    "Email",
    "Project Type",
    "Location",
    "Budget Range",
    "Status",
    "Priority",
    "Assignee",
    "Next Follow-Up",
    "Last Contacted",
    "Requirements",
  ];

  const lines = [headers.map((h) => escapeCsvCell(h)).join(",")];

  for (const row of rows) {
    lines.push(
      [
        row.reference,
        row.createdAt,
        row.name,
        row.mobile,
        row.whatsappNumber,
        row.email,
        row.projectType,
        row.location,
        row.budgetRange,
        row.status,
        row.priority,
        row.assigneeName,
        row.nextFollowUpAt,
        row.lastContactedAt,
        row.requirements,
      ]
        .map((val) => escapeCsvCell(val))
        .join(",")
    );
  }

  return lines.join("\r\n");
}
