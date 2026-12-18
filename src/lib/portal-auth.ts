import "server-only";
import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import { createServerSupabaseClient, isSupabaseAuthConfigured } from "@/lib/supabase-ssr";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export type PortalRole =
  | "owner"
  | "office_manager"
  | "architect"
  | "civil_engineer"
  | "site_supervisor"
  | "accountant"
  | "client";

export type PortalModule =
  | "dashboard"
  | "enquiries"
  | "projects"
  | "site_reports"
  | "checklists"
  | "materials"
  | "labour"
  | "drawings"
  | "clients"
  | "accounts"
  | "team"
  | "calendar"
  | "reports"
  | "settings"
  | "client_projects";

export interface RoleDefinition {
  name: PortalRole;
  label: string;
  modules: PortalModule[];
  isAdmin: boolean;
  requiresMfa: boolean;
}

export const PORTAL_ROLES: Record<PortalRole, RoleDefinition> = {
  owner: {
    name: "owner",
    label: "Super Admin / Owner",
    modules: [
      "dashboard",
      "enquiries",
      "projects",
      "site_reports",
      "checklists",
      "materials",
      "labour",
      "drawings",
      "clients",
      "accounts",
      "team",
      "calendar",
      "reports",
      "settings",
    ],
    isAdmin: true,
    requiresMfa: true,
  },
  office_manager: {
    name: "office_manager",
    label: "Office Manager",
    modules: ["dashboard", "enquiries", "clients", "projects", "calendar", "team", "reports"],
    isAdmin: true,
    requiresMfa: false,
  },
  architect: {
    name: "architect",
    label: "Architect",
    modules: ["dashboard", "projects", "drawings", "clients"],
    isAdmin: true,
    requiresMfa: false,
  },
  civil_engineer: {
    name: "civil_engineer",
    label: "Civil Engineer",
    modules: ["dashboard", "projects", "site_reports", "checklists", "materials"],
    isAdmin: true,
    requiresMfa: false,
  },
  site_supervisor: {
    name: "site_supervisor",
    label: "Site Supervisor",
    modules: ["dashboard", "projects", "site_reports", "labour", "checklists", "materials"],
    isAdmin: true,
    requiresMfa: false,
  },
  accountant: {
    name: "accountant",
    label: "Accountant",
    modules: ["dashboard", "accounts", "reports"],
    isAdmin: true,
    requiresMfa: false,
  },
  client: {
    name: "client",
    label: "Client",
    modules: ["dashboard", "client_projects"],
    isAdmin: false,
    requiresMfa: false,
  },
};

export function canManageProjects(role: PortalRole): boolean {
  return (
    role === "owner" ||
    role === "office_manager" ||
    role === "architect" ||
    role === "civil_engineer"
  );
}

/**
 * Strong password policy: minimum 12 chars with upper, lower, digit, and symbol.
 */
export function validateStrongPassword(password: string): string | null {
  if (password.length < 12) {
    return "Password must be at least 12 characters long.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter.";
  }
  if (!/\d/.test(password)) {
    return "Password must include at least one number.";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must include at least one special character.";
  }
  return null;
}

export function extractRequestIp(request: NextRequest | Request): string {
  const headers = request.headers;
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}

export type AuditEventType =
  | "login"
  | "logout"
  | "failed_login"
  | "mfa_enrolled"
  | "mfa_verified"
  | "password_reset_requested"
  | "session_timeout"
  | "project_created"
  | "project_updated"
  | "project_deleted"
  | "project_image_uploaded"
  | "project_image_deleted";

export async function writeAuditLog(params: {
  userId?: string | null;
  email?: string | null;
  eventType: AuditEventType;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const admin = getSupabaseAdminClient();
  if (!admin) return;

  try {
    await admin.from("audit_log").insert({
      user_id: params.userId ?? null,
      email: params.email ?? null,
      event_type: params.eventType,
      ip_address: params.ipAddress ?? null,
      user_agent: params.userAgent ?? null,
      metadata: params.metadata ?? {},
    });
  } catch (err) {
    console.error("[audit_log] write failed:", err);
  }
}

const MAX_LOGIN_FAILURES = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;

interface MemoryLockEntry {
  count: number;
  firstFailedAt: number;
  lockedUntil: number | null;
}

const globalLockStore = globalThis as typeof globalThis & {
  __sunshineLoginLocks?: Map<string, MemoryLockEntry>;
};
const memoryLocks = globalLockStore.__sunshineLoginLocks ?? new Map<string, MemoryLockEntry>();
if (!globalLockStore.__sunshineLoginLocks) {
  globalLockStore.__sunshineLoginLocks = memoryLocks;
}

function hashAttemptKey(raw: string): string {
  return crypto.createHash("sha256").update(raw.toLowerCase()).digest("hex");
}

export async function checkLoginLockout(
  email: string,
  ip: string
): Promise<{ locked: boolean; retryAfterSeconds: number }> {
  const keys = [hashAttemptKey(`email:${email.trim()}`), hashAttemptKey(`ip:${ip}`)];
  const admin = getSupabaseAdminClient();
  const now = Date.now();

  if (admin) {
    const { data } = await admin
      .from("login_attempts")
      .select("key, locked_until")
      .in("key", keys);

    if (data && data.length > 0) {
      for (const row of data) {
        if (row.locked_until) {
          const lockedMs = new Date(row.locked_until).getTime();
          if (lockedMs > now) {
            return {
              locked: true,
              retryAfterSeconds: Math.max(1, Math.ceil((lockedMs - now) / 1000)),
            };
          }
        }
      }
    }
  }

  for (const key of keys) {
    const mem = memoryLocks.get(key);
    if (mem?.lockedUntil && mem.lockedUntil > now) {
      return {
        locked: true,
        retryAfterSeconds: Math.max(1, Math.ceil((mem.lockedUntil - now) / 1000)),
      };
    }
  }

  return { locked: false, retryAfterSeconds: 0 };
}

export async function recordLoginFailure(email: string, ip: string): Promise<{
  locked: boolean;
  attemptsRemaining: number;
  retryAfterSeconds: number;
}> {
  const keys = [hashAttemptKey(`email:${email.trim()}`), hashAttemptKey(`ip:${ip}`)];
  const admin = getSupabaseAdminClient();
  const now = Date.now();
  let maxFailures = 0;
  let lockedUntilMs: number | null = null;

  for (const key of keys) {
    const existing = memoryLocks.get(key);
    const inWindow = existing && now - existing.firstFailedAt <= LOCKOUT_WINDOW_MS;
    const count = inWindow ? existing.count + 1 : 1;
    const firstFailedAt = inWindow ? existing.firstFailedAt : now;
    const lockUntil = count >= MAX_LOGIN_FAILURES ? now + LOCKOUT_WINDOW_MS : null;

    memoryLocks.set(key, { count, firstFailedAt, lockedUntil: lockUntil });
    maxFailures = Math.max(maxFailures, count);
    if (lockUntil) lockedUntilMs = lockUntil;

    if (admin) {
      const { data: row } = await admin
        .from("login_attempts")
        .select("failed_count, first_failed_at")
        .eq("key", key)
        .maybeSingle();

      const dbInWindow =
        row && now - new Date(row.first_failed_at).getTime() <= LOCKOUT_WINDOW_MS;
      const dbCount = dbInWindow ? row.failed_count + 1 : 1;
      const dbFirst = dbInWindow ? row.first_failed_at : new Date(now).toISOString();
      const dbLock =
        dbCount >= MAX_LOGIN_FAILURES
          ? new Date(now + LOCKOUT_WINDOW_MS).toISOString()
          : null;

      await admin.from("login_attempts").upsert({
        key,
        failed_count: dbCount,
        first_failed_at: dbFirst,
        locked_until: dbLock,
        updated_at: new Date(now).toISOString(),
      });

      maxFailures = Math.max(maxFailures, dbCount);
      if (dbLock) lockedUntilMs = new Date(dbLock).getTime();
    }
  }

  return {
    locked: maxFailures >= MAX_LOGIN_FAILURES,
    attemptsRemaining: Math.max(0, MAX_LOGIN_FAILURES - maxFailures),
    retryAfterSeconds: lockedUntilMs
      ? Math.max(1, Math.ceil((lockedUntilMs - now) / 1000))
      : 0,
  };
}

export async function clearLoginAttempts(email: string, ip: string): Promise<void> {
  const keys = [hashAttemptKey(`email:${email.trim()}`), hashAttemptKey(`ip:${ip}`)];
  for (const key of keys) {
    memoryLocks.delete(key);
  }
  const admin = getSupabaseAdminClient();
  if (admin) {
    await admin.from("login_attempts").delete().in("key", keys);
  }
}

export interface PortalSessionContext {
  configured: boolean;
  authenticated: boolean;
  userId: string | null;
  email: string | null;
  displayName: string | null;
  role: PortalRole | null;
  roleDef: RoleDefinition | null;
  active: boolean;
  aal: "aal1" | "aal2" | null;
  hasVerifiedTotp: boolean;
  requiresMfaChallenge: boolean;
  requiresMfaEnrollment: boolean;
}

export async function getPortalSessionContext(): Promise<PortalSessionContext> {
  if (!isSupabaseAuthConfigured()) {
    return {
      configured: false,
      authenticated: false,
      userId: null,
      email: null,
      displayName: null,
      role: null,
      roleDef: null,
      active: false,
      aal: null,
      hasVerifiedTotp: false,
      requiresMfaChallenge: false,
      requiresMfaEnrollment: false,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      configured: false,
      authenticated: false,
      userId: null,
      email: null,
      displayName: null,
      role: null,
      roleDef: null,
      active: false,
      aal: null,
      hasVerifiedTotp: false,
      requiresMfaChallenge: false,
      requiresMfaEnrollment: false,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      configured: true,
      authenticated: false,
      userId: null,
      email: null,
      displayName: null,
      role: null,
      roleDef: null,
      active: false,
      aal: null,
      hasVerifiedTotp: false,
      requiresMfaChallenge: false,
      requiresMfaEnrollment: false,
    };
  }

  const admin = getSupabaseAdminClient();
  const profileClient = admin ?? supabase;

  const { data: profile } = await profileClient
    .from("profiles")
    .select("user_id, display_name, role, active")
    .eq("user_id", user.id)
    .maybeSingle();

  const role = (profile?.role as PortalRole | undefined) ?? null;
  const roleDef = role && role in PORTAL_ROLES ? PORTAL_ROLES[role] : null;
  const active = Boolean(profile?.active);

  const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const { data: factorsData } = await supabase.auth.mfa.listFactors();

  const verifiedTotpFactors = (factorsData?.totp ?? []).filter(
    (factor) => factor.status === "verified"
  );
  const hasVerifiedTotp = verifiedTotpFactors.length > 0;
  const currentAal = (aalData?.currentLevel as "aal1" | "aal2" | null) ?? "aal1";

  const requiresMfaChallenge = Boolean(
    roleDef?.isAdmin && hasVerifiedTotp && currentAal !== "aal2"
  );
  const requiresMfaEnrollment = Boolean(roleDef?.requiresMfa && !hasVerifiedTotp);

  return {
    configured: true,
    authenticated: true,
    userId: user.id,
    email: user.email ?? null,
    displayName: profile?.display_name ?? user.email ?? "Portal User",
    role,
    roleDef,
    active,
    aal: currentAal,
    hasVerifiedTotp,
    requiresMfaChallenge,
    requiresMfaEnrollment,
  };
}
