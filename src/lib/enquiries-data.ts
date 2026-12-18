import "server-only";
import { canManageEnquiries, type PortalSessionContext } from "@/lib/portal-auth";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export interface PortalEnquiryNotification {
  id: string;
  channel: "dashboard" | "email" | "whatsapp";
  status: "pending" | "sent" | "failed";
  attempts: number;
  providerMessageId: string | null;
  error: string | null;
  sentAt: string | null;
}

export interface PortalEnquiryNote {
  id: string;
  authorId: string | null;
  authorName: string;
  note: string;
  createdAt: string;
}

export interface PortalEnquiryRecord {
  id: string;
  reference: string;
  createdAt: string;
  name: string;
  mobile: string;
  whatsappNumber: string;
  email: string;
  projectType: string;
  location: string;
  budgetRange: string;
  requirements: string;
  status: string;
  priority: "normal" | "high";
  assignedTo: string | null;
  assigneeName: string | null;
  nextFollowUpAt: string | null;
  lastContactedAt: string | null;
  isRead: boolean;
  source: string;
  consentAt: string | null;
  notifications: PortalEnquiryNotification[];
  notes: PortalEnquiryNote[];
}

export interface PortalStaffMember {
  userId: string;
  displayName: string;
  role: string;
  email: string | null;
}

export interface EnquiryFilters {
  q?: string;
  status?: string;
  projectType?: string;
  budgetRange?: string;
  assignedTo?: string;
  dateFrom?: string;
  dateTo?: string;
}

export async function getUnreadEnquiriesCount(
  context: PortalSessionContext
): Promise<number> {
  const admin = getSupabaseAdminClient();
  if (!admin || !context.authenticated || !context.active || !context.role) {
    return 0;
  }
  if (!canManageEnquiries(context.role)) {
    return 0;
  }
  const { count } = await admin
    .from("enquiries")
    .select("id", { count: "exact", head: true })
    .eq("is_read", false);
  return count ?? 0;
}

export async function getPortalEnquiriesData(
  context: PortalSessionContext,
  filters: EnquiryFilters = {}
): Promise<{
  enquiries: PortalEnquiryRecord[];
  staffMembers: PortalStaffMember[];
  unreadCount: number;
}> {
  const admin = getSupabaseAdminClient();
  if (
    !admin ||
    !context.authenticated ||
    !context.active ||
    !context.role ||
    !canManageEnquiries(context.role)
  ) {
    return { enquiries: [], staffMembers: [], unreadCount: 0 };
  }

  const { data: staffRows } = await admin
    .from("profiles")
    .select("user_id, display_name, role, email, active")
    .eq("active", true)
    .neq("role", "client")
    .order("display_name", { ascending: true });

  const staffMembers: PortalStaffMember[] = (staffRows ?? []).map((row) => ({
    userId: row.user_id,
    displayName: row.display_name,
    role: row.role,
    email: row.email ?? null,
  }));

  const staffNameMap = new Map(staffMembers.map((s) => [s.userId, s.displayName]));

  let query = admin
    .from("enquiries")
    .select(
      "id, reference, created_at, name, phone, mobile, whatsapp_number, email, service, project_type, location, budget_range, message, requirements, status, priority, assigned_to, next_follow_up_at, last_contacted_at, is_read, source, consent_at, enquiry_notifications(id, channel, status, attempts, provider_message_id, error, sent_at), enquiry_notes(id, author_id, author_name, note, created_at)"
    )
    .order("created_at", { ascending: false });

  if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }
  if (filters.projectType && filters.projectType !== "all") {
    query = query.eq("service", filters.projectType);
  }
  if (filters.budgetRange && filters.budgetRange !== "all") {
    query = query.eq("budget_range", filters.budgetRange);
  }
  if (filters.assignedTo && filters.assignedTo !== "all") {
    if (filters.assignedTo === "unassigned") {
      query = query.is("assigned_to", null);
    } else {
      query = query.eq("assigned_to", filters.assignedTo);
    }
  }
  if (filters.dateFrom) {
    query = query.gte("created_at", `${filters.dateFrom}T00:00:00.000Z`);
  }
  if (filters.dateTo) {
    query = query.lte("created_at", `${filters.dateTo}T23:59:59.999Z`);
  }

  const { data: rows } = await query.limit(250);
  const searchTerm = filters.q?.trim().toLowerCase() ?? "";

  const mapped: PortalEnquiryRecord[] = (rows ?? [])
    .map((row) => {
      const mobile = row.mobile ?? row.phone ?? "";
      const reference = row.reference ?? row.id;
      const projectType = row.project_type ?? row.service ?? "";
      const requirements = row.requirements ?? row.message ?? "";

      const notifications: PortalEnquiryNotification[] = (
        (row.enquiry_notifications as Array<{
          id: string;
          channel: "dashboard" | "email" | "whatsapp";
          status: string;
          attempts: number;
          provider_message_id: string | null;
          error: string | null;
          sent_at: string | null;
        }>) ?? []
      ).map((n) => ({
        id: n.id,
        channel: n.channel,
        status: (n.status?.toLowerCase() as "pending" | "sent" | "failed") ?? "pending",
        attempts: Number(n.attempts ?? 0),
        providerMessageId: n.provider_message_id ?? null,
        error: n.error ?? null,
        sentAt: n.sent_at ?? null,
      }));

      const notes: PortalEnquiryNote[] = (
        (row.enquiry_notes as Array<{
          id: string;
          author_id: string | null;
          author_name: string;
          note: string;
          created_at: string;
        }>) ?? []
      )
        .map((n) => ({
          id: n.id,
          authorId: n.author_id ?? null,
          authorName: n.author_name,
          note: n.note,
          createdAt: n.created_at,
        }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return {
        id: row.id,
        reference,
        createdAt: row.created_at,
        name: row.name,
        mobile,
        whatsappNumber: row.whatsapp_number ?? mobile,
        email: row.email ?? "",
        projectType,
        location: row.location ?? "",
        budgetRange: row.budget_range ?? "Not sure",
        requirements,
        status: row.status?.toLowerCase() ?? "new",
        priority: (row.priority as "normal" | "high") ?? "normal",
        assignedTo: row.assigned_to ?? null,
        assigneeName: row.assigned_to ? staffNameMap.get(row.assigned_to) ?? "Team Member" : null,
        nextFollowUpAt: row.next_follow_up_at ?? null,
        lastContactedAt: row.last_contacted_at ?? null,
        isRead: Boolean(row.is_read),
        source: row.source ?? "website",
        consentAt: row.consent_at ?? row.created_at,
        notifications,
        notes,
      };
    })
    .filter((item) => {
      if (!searchTerm) return true;
      return (
        item.name.toLowerCase().includes(searchTerm) ||
        item.mobile.toLowerCase().includes(searchTerm) ||
        item.reference.toLowerCase().includes(searchTerm) ||
        item.location.toLowerCase().includes(searchTerm)
      );
    });

  // Sort assigned-to-current-user enquiries first while keeping newest ordering within each group
  if (context.userId) {
    mapped.sort((a, b) => {
      const aMine = a.assignedTo === context.userId ? 1 : 0;
      const bMine = b.assignedTo === context.userId ? 1 : 0;
      if (aMine !== bMine) return bMine - aMine;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  const unreadCount = mapped.filter((e) => !e.isRead).length;

  return { enquiries: mapped, staffMembers, unreadCount };
}
