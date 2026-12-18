"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  RefreshCw,
  RotateCw,
  Send,
} from "lucide-react";
import {
  ENQUIRY_BUDGET_RANGES,
  ENQUIRY_SERVICES,
  ENQUIRY_STATUS_OPTIONS,
} from "@content/site-content";
import type { PortalEnquiryRecord, PortalStaffMember } from "@/lib/enquiries-data";

interface PortalEnquiriesManagerProps {
  initialEnquiries: PortalEnquiryRecord[];
  staffMembers: PortalStaffMember[];
  currentUserId: string | null;
  dbConfigured: boolean;
  initialSelectedId?: string;
}

export function PortalEnquiriesManager({
  initialEnquiries,
  staffMembers,
  currentUserId,
  dbConfigured,
  initialSelectedId,
}: PortalEnquiriesManagerProps) {
  const [enquiries, setEnquiries] = useState<PortalEnquiryRecord[]>(initialEnquiries);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId ?? initialEnquiries[0]?.id ?? null
  );

  // Filters
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [projectTypeFilter, setProjectTypeFilter] = useState("all");
  const [budgetFilter, setBudgetFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Note & action state
  const [noteInput, setNoteInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [retryingKey, setRetryingKey] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const buildFilterParams = useCallback(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (projectTypeFilter !== "all") params.set("projectType", projectTypeFilter);
    if (budgetFilter !== "all") params.set("budgetRange", budgetFilter);
    if (assigneeFilter !== "all") params.set("assignedTo", assigneeFilter);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    return params;
  }, [q, statusFilter, projectTypeFilter, budgetFilter, assigneeFilter, dateFrom, dateTo]);

  const fetchEnquiries = useCallback(async () => {
    if (!dbConfigured) return;
    try {
      const qs = buildFilterParams().toString();
      const res = await fetch(`/api/portal/enquiries${qs ? `?${qs}` : ""}`);
      if (!res.ok) return;
      const data = (await res.json()) as { enquiries?: PortalEnquiryRecord[] };
      if (data.enquiries) {
        setEnquiries(data.enquiries);
      }
    } catch {
      // Passive background refresh ignores transient errors
    }
  }, [dbConfigured, buildFilterParams]);

  // Refresh every 30 seconds while dashboard is open
  useEffect(() => {
    if (!dbConfigured) return;
    const timer = globalThis.setInterval(() => {
      void fetchEnquiries();
    }, 30_000);
    return () => globalThis.clearInterval(timer);
  }, [dbConfigured, fetchEnquiries]);

  useEffect(() => {
    void fetchEnquiries();
  }, [fetchEnquiries]);

  const selectedEnquiry = useMemo(
    () => enquiries.find((e) => e.id === selectedId) ?? null,
    [enquiries, selectedId]
  );

  // Overdue and due-today follow-ups
  const { overdueFollowUps, dueTodayFollowUps } = useMemo(() => {
    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const endToday = startToday + 24 * 60 * 60 * 1000 - 1;
    const overdue: PortalEnquiryRecord[] = [];
    const dueToday: PortalEnquiryRecord[] = [];

    for (const item of enquiries) {
      if (!item.nextFollowUpAt || item.status === "converted" || item.status === "closed") continue;
      const followMs = new Date(item.nextFollowUpAt).getTime();
      if (followMs < now.getTime()) {
        overdue.push(item);
      } else if (followMs >= startToday && followMs <= endToday) {
        dueToday.push(item);
      }
    }
    return { overdueFollowUps: overdue, dueTodayFollowUps: dueToday };
  }, [enquiries]);

  async function selectEnquiry(item: PortalEnquiryRecord) {
    setSelectedId(item.id);
    setError(null);
    setStatusMessage(null);

    if (!item.isRead && dbConfigured) {
      await fetch(`/api/portal/enquiries/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: true }),
      });
      setEnquiries((prev) =>
        prev.map((e) => (e.id === item.id ? { ...e, isRead: true } : e))
      );
    }
  }

  async function updateEnquiryFields(
    id: string,
    payload: {
      status?: string;
      priority?: "normal" | "high";
      assignedTo?: string | null;
      nextFollowUpAt?: string | null;
      markContacted?: boolean;
    },
    successLabel: string
  ) {
    setError(null);
    setStatusMessage(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/portal/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !result.ok) {
        setError(result.error ?? "Failed to update enquiry.");
        return;
      }
      await fetchEnquiries();
      setStatusMessage(successLabel);
    } finally {
      setSaving(false);
    }
  }

  async function handleAddNote(e: FormEvent) {
    e.preventDefault();
    if (!selectedEnquiry || !noteInput.trim()) return;
    setError(null);
    setStatusMessage(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/portal/enquiries/${selectedEnquiry.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: noteInput.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Failed to save note.");
        return;
      }
      setNoteInput("");
      await fetchEnquiries();
      setStatusMessage("Internal note added.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRetryNotification(enquiryId: string, channel: "email" | "whatsapp") {
    setError(null);
    setStatusMessage(null);
    setRetryingKey(`${enquiryId}:${channel}`);
    try {
      const res = await fetch(`/api/portal/enquiries/${enquiryId}/retry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel }),
      });
      const result = (await res.json()) as {
        ok?: boolean;
        error?: string;
        outcome?: { status: string; error?: string | null };
      };
      if (!res.ok || !result.ok) {
        setError(result.error ?? "Retry failed.");
        return;
      }
      await fetchEnquiries();
      setStatusMessage(
        result.outcome?.status === "sent"
          ? `${channel.toUpperCase()} notification delivered.`
          : `${channel.toUpperCase()} retry recorded: ${result.outcome?.error ?? "failed"}`
      );
    } finally {
      setRetryingKey(null);
    }
  }

  const exportUrl = `/api/portal/enquiries/export${
    buildFilterParams().toString() ? `?${buildFilterParams().toString()}` : ""
  }`;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-outline-variant pb-6">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md uppercase text-antique-gold">
            Lead Intake &amp; Follow-up
          </span>
          <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.15] text-on-surface">
            Enquiry Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!dbConfigured}
            onClick={() => void fetchEnquiries()}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 border border-outline-variant bg-warm-ivory font-label text-label-sm uppercase hover:border-matte-black disabled:opacity-50"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Refresh</span>
          </button>
          <a
            href={dbConfigured ? exportUrl : "#"}
            aria-disabled={!dbConfigured}
            className={`inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-matte-black text-warm-ivory font-label text-label-sm uppercase hover:bg-champagne-gold hover:text-on-accent transition-colors ${
              !dbConfigured ? "pointer-events-none opacity-50" : ""
            }`}
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      {/* Overdue & Due-Today Follow-Ups Banner */}
      {(overdueFollowUps.length > 0 || dueTodayFollowUps.length > 0) && (
        <section
          aria-label="Follow-up reminders"
          className="bg-sand-linen border border-champagne-gold border-l-4 p-5 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2 text-antique-gold">
            <Clock className="w-4 h-4" aria-hidden="true" />
            <h2 className="font-label text-label-md uppercase">
              Priority Follow-ups ({overdueFollowUps.length} Overdue · {dueTodayFollowUps.length} Due Today)
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {[...overdueFollowUps, ...dueTodayFollowUps].slice(0, 8).map((item) => (
              <button
                key={`followup-${item.id}`}
                type="button"
                onClick={() => void selectEnquiry(item)}
                className="min-h-[38px] px-3 py-1.5 bg-warm-ivory border border-outline-variant text-left font-body text-body-sm hover:border-champagne-gold"
              >
                <span className="font-medium">{item.reference}</span> — {item.name} (
                {new Date(item.nextFollowUpAt!).toLocaleDateString("en-IN")})
              </button>
            ))}
          </div>
        </section>
      )}

      {error && (
        <div role="alert" className="bg-sand-linen border-l-4 border-matte-black p-4 text-body-sm text-red-900">
          {error}
        </div>
      )}
      {statusMessage && (
        <div role="status" className="bg-sand-linen border-l-4 border-champagne-gold p-4 text-body-sm">
          {statusMessage}
        </div>
      )}

      {/* Search & Multi-Facet Filter Bar */}
      <section aria-label="Filter enquiries" className="bg-sand-linen/70 border border-outline-variant p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="enq-search" className="font-label text-label-sm uppercase">
            Search
          </label>
          <input
            id="enq-search"
            type="search"
            placeholder="Name, mobile, ref, location..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-3 py-2 text-body-sm"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="enq-filter-status" className="font-label text-label-sm uppercase">
            Status
          </label>
          <select
            id="enq-filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-3 py-2 text-body-sm"
          >
            <option value="all">All Statuses</option>
            {ENQUIRY_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="enq-filter-type" className="font-label text-label-sm uppercase">
            Project Type
          </label>
          <select
            id="enq-filter-type"
            value={projectTypeFilter}
            onChange={(e) => setProjectTypeFilter(e.target.value)}
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-3 py-2 text-body-sm"
          >
            <option value="all">All Types</option>
            {ENQUIRY_SERVICES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="enq-filter-budget" className="font-label text-label-sm uppercase">
            Budget Range
          </label>
          <select
            id="enq-filter-budget"
            value={budgetFilter}
            onChange={(e) => setBudgetFilter(e.target.value)}
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-3 py-2 text-body-sm"
          >
            <option value="all">All Budgets</option>
            {ENQUIRY_BUDGET_RANGES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="enq-filter-assignee" className="font-label text-label-sm uppercase">
            Assignee
          </label>
          <select
            id="enq-filter-assignee"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-3 py-2 text-body-sm"
          >
            <option value="all">Anyone</option>
            <option value="unassigned">Unassigned</option>
            {staffMembers.map((member) => (
              <option key={member.userId} value={member.userId}>
                {member.displayName} ({member.role.replace(/_/g, " ")})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="enq-date-from" className="font-label text-label-sm uppercase">
            From Date
          </label>
          <input
            id="enq-date-from"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-3 py-2 text-body-sm"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="enq-date-to" className="font-label text-label-sm uppercase">
            To Date
          </label>
          <input
            id="enq-date-to"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full min-h-[44px] bg-warm-ivory border border-outline px-3 py-2 text-body-sm"
          />
        </div>
      </section>

      {/* Split Master-Detail Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Enquiry Queue */}
        <section aria-label="Enquiry list" className="lg:col-span-5 flex flex-col gap-3">
          {enquiries.length === 0 ? (
            <div className="bg-sand-linen/60 border border-outline-variant p-8 text-body-sm text-on-surface-variant">
              {dbConfigured
                ? "No enquiries match the active filters."
                : "Enquiry queue will populate once Supabase credentials are added to Vercel."}
            </div>
          ) : (
            enquiries.map((item) => {
              const active = item.id === selectedEnquiry?.id;
              const isMine = currentUserId && item.assignedTo === currentUserId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void selectEnquiry(item)}
                  className={`w-full text-left p-4 border transition-colors flex flex-col gap-2 ${
                    active
                      ? "bg-sand-linen border-champagne-gold border-l-4"
                      : "bg-warm-ivory border-outline-variant hover:border-champagne-gold/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm uppercase text-antique-gold tabular-nums">
                      {item.reference}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isMine && (
                        <span className="px-2 py-0.5 bg-matte-black text-warm-ivory font-label text-label-sm uppercase">
                          Mine
                        </span>
                      )}
                      {!item.isRead && (
                        <span className="px-2 py-0.5 bg-champagne-gold text-on-accent font-label text-label-sm uppercase">
                          Unread
                        </span>
                      )}
                      <span className="px-2 py-0.5 border border-outline-variant font-label text-label-sm uppercase">
                        {item.status.replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>
                  <p className="font-headline text-headline-sm text-on-surface">{item.name}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {item.projectType} · {item.location || "Location N/A"} · {item.budgetRange}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant/80">
                    {item.mobile} ·{" "}
                    {new Date(item.createdAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </button>
              );
            })
          )}
        </section>

        {/* Selected Enquiry Detail */}
        <section aria-label="Selected enquiry detail" className="lg:col-span-7">
          {!selectedEnquiry ? (
            <div className="bg-sand-linen/40 border border-outline-variant p-8 text-body-md text-on-surface-variant">
              Select an enquiry from the list to view requirements, notification status, and internal notes.
            </div>
          ) : (
            <div className="bg-sand-linen/60 border border-outline-variant border-t-2 border-t-champagne-gold p-6 sm:p-8 flex flex-col gap-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-outline-variant pb-4">
                <div>
                  <span className="font-label text-label-sm uppercase text-antique-gold">
                    {selectedEnquiry.reference}
                  </span>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    {selectedEnquiry.name}
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Mobile: {selectedEnquiry.mobile} · WhatsApp: {selectedEnquiry.whatsappNumber} ·{" "}
                    {selectedEnquiry.email}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    void updateEnquiryFields(
                      selectedEnquiry.id,
                      { markContacted: true },
                      "Marked as contacted with timestamp."
                    )
                  }
                  className="min-h-[44px] px-5 py-2.5 bg-matte-black text-warm-ivory font-label text-label-sm uppercase hover:bg-champagne-gold hover:text-on-accent transition-colors disabled:opacity-50"
                >
                  Mark Contacted
                </button>
              </div>

              {/* Project Specifications */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-warm-ivory border border-outline-variant p-4">
                <div>
                  <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                    Project Type
                  </span>
                  <span className="font-body text-body-sm font-medium">{selectedEnquiry.projectType}</span>
                </div>
                <div>
                  <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                    Location
                  </span>
                  <span className="font-body text-body-sm font-medium">{selectedEnquiry.location}</span>
                </div>
                <div>
                  <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                    Budget Range
                  </span>
                  <span className="font-body text-body-sm font-medium">{selectedEnquiry.budgetRange}</span>
                </div>
              </div>

              <div className="bg-warm-ivory border border-outline-variant p-4">
                <span className="font-label text-label-sm uppercase text-on-surface-variant block mb-1">
                  Client Requirements
                </span>
                <p className="font-body text-body-md text-on-surface whitespace-pre-line">
                  {selectedEnquiry.requirements}
                </p>
              </div>

              {/* Management Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="detail-status" className="font-label text-label-sm uppercase">
                    Status
                  </label>
                  <select
                    id="detail-status"
                    value={selectedEnquiry.status}
                    disabled={saving}
                    onChange={(e) =>
                      void updateEnquiryFields(
                        selectedEnquiry.id,
                        { status: e.target.value },
                        "Status updated."
                      )
                    }
                    className="w-full min-h-[44px] bg-warm-ivory border border-outline px-3 py-2 text-body-sm"
                  >
                    {ENQUIRY_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="detail-assignee" className="font-label text-label-sm uppercase">
                    Assign Team Member
                  </label>
                  <select
                    id="detail-assignee"
                    value={selectedEnquiry.assignedTo ?? ""}
                    disabled={saving}
                    onChange={(e) =>
                      void updateEnquiryFields(
                        selectedEnquiry.id,
                        { assignedTo: e.target.value || null },
                        "Enquiry assignee updated."
                      )
                    }
                    className="w-full min-h-[44px] bg-warm-ivory border border-outline px-3 py-2 text-body-sm"
                  >
                    <option value="">Unassigned</option>
                    {staffMembers.map((member) => (
                      <option key={member.userId} value={member.userId}>
                        {member.displayName} ({member.role.replace(/_/g, " ")})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="detail-priority" className="font-label text-label-sm uppercase">
                    Priority
                  </label>
                  <select
                    id="detail-priority"
                    value={selectedEnquiry.priority}
                    disabled={saving}
                    onChange={(e) =>
                      void updateEnquiryFields(
                        selectedEnquiry.id,
                        { priority: e.target.value as "normal" | "high" },
                        "Priority updated."
                      )
                    }
                    className="w-full min-h-[44px] bg-warm-ivory border border-outline px-3 py-2 text-body-sm"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="detail-followup" className="font-label text-label-sm uppercase">
                    Next Follow-Up Reminder
                  </label>
                  <input
                    id="detail-followup"
                    type="datetime-local"
                    disabled={saving}
                    value={
                      selectedEnquiry.nextFollowUpAt
                        ? selectedEnquiry.nextFollowUpAt.slice(0, 16)
                        : ""
                    }
                    onChange={(e) =>
                      void updateEnquiryFields(
                        selectedEnquiry.id,
                        { nextFollowUpAt: e.target.value || null },
                        "Follow-up reminder scheduled."
                      )
                    }
                    className="w-full min-h-[44px] bg-warm-ivory border border-outline px-3 py-2 text-body-sm"
                  />
                </div>
              </div>

              {/* Notification Delivery Statuses + Idempotent Retry */}
              <div className="border-t border-outline-variant pt-5 flex flex-col gap-3">
                <span className="font-label text-label-sm uppercase text-antique-gold">
                  Notification Delivery Log
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {selectedEnquiry.notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className="bg-warm-ivory border border-outline-variant p-3 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-sm uppercase">{notif.channel}</span>
                        {notif.status === "sent" ? (
                          <span className="inline-flex items-center gap-1 text-body-sm text-green-800">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Sent
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-body-sm text-red-900">
                            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" /> {notif.status}
                          </span>
                        )}
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Attempts: {notif.attempts}
                      </p>
                      {notif.error && (
                        <p className="font-body text-body-sm text-red-900 break-words">
                          {notif.error}
                        </p>
                      )}
                      {notif.status !== "sent" &&
                        (notif.channel === "email" || notif.channel === "whatsapp") && (
                          <button
                            type="button"
                            disabled={retryingKey === `${selectedEnquiry.id}:${notif.channel}`}
                            onClick={() =>
                              void handleRetryNotification(
                                selectedEnquiry.id,
                                notif.channel as "email" | "whatsapp"
                              )
                            }
                            className="mt-auto inline-flex items-center justify-center gap-1.5 min-h-[38px] border border-matte-black px-3 py-1 font-label text-label-sm uppercase hover:bg-matte-black hover:text-warm-ivory"
                          >
                            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Retry {notif.channel}</span>
                          </button>
                        )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Internal Notes Log */}
              <div className="border-t border-outline-variant pt-5 flex flex-col gap-4">
                <span className="font-label text-label-sm uppercase text-antique-gold">
                  Internal Studio Notes ({selectedEnquiry.notes.length})
                </span>
                <form onSubmit={handleAddNote} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    placeholder="Add follow-up call summary or quotation note..."
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    aria-label="Internal enquiry note"
                    className="flex-1 min-h-[44px] bg-warm-ivory border border-outline px-3 py-2 text-body-sm"
                  />
                  <button
                    type="submit"
                    disabled={saving || !noteInput.trim()}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 bg-matte-black text-warm-ivory font-label text-label-sm uppercase hover:bg-champagne-gold hover:text-on-accent disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add Note</span>
                  </button>
                </form>

                <div className="flex flex-col gap-2">
                  {selectedEnquiry.notes.map((n) => (
                    <div
                      key={n.id}
                      className="bg-warm-ivory border border-outline-variant p-3 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-body-sm text-on-surface-variant">
                        <span className="font-medium text-on-surface">{n.authorName}</span>
                        <span>{new Date(n.createdAt).toLocaleString("en-IN")}</span>
                      </div>
                      <p className="font-body text-body-sm text-on-surface">{n.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
