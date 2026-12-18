import { describe, expect, it, vi } from "vitest";
import { validateStrongPassword } from "@/lib/password-policy";
import {
  canManageEnquiries,
  canManageProjects,
  canViewProjectsModule,
  PORTAL_ROLES,
} from "@/lib/portal-roles";

vi.mock("server-only", () => ({}));

describe("Strong password policy", () => {
  it("rejects short or weak passwords", () => {
    expect(validateStrongPassword("Short1!")).toMatch(/12 characters/i);
    expect(validateStrongPassword("alllowercase1!")).toMatch(/uppercase/i);
    expect(validateStrongPassword("ALLUPPERCASE1!")).toMatch(/lowercase/i);
    expect(validateStrongPassword("NoNumbersHere!")).toMatch(/number/i);
    expect(validateStrongPassword("NoSymbolsHere12")).toMatch(/special character/i);
  });

  it("accepts strong 12+ character passwords", () => {
    expect(validateStrongPassword("SunshineArch#2026")).toBeNull();
  });
});

describe("Portal role & MFA rules", () => {
  it("requires MFA enrollment for owner and treats staff roles as admin", () => {
    expect(PORTAL_ROLES.owner.requiresMfa).toBe(true);
    expect(PORTAL_ROLES.owner.isAdmin).toBe(true);
    expect(PORTAL_ROLES.office_manager.isAdmin).toBe(true);
    expect(PORTAL_ROLES.client.isAdmin).toBe(false);
    expect(PORTAL_ROLES.client.modules).toEqual(["dashboard", "client_projects"]);
  });

  it("enforces module permissions by role", () => {
    expect(canManageProjects("owner")).toBe(true);
    expect(canManageProjects("architect")).toBe(true);
    expect(canManageProjects("civil_engineer")).toBe(true);
    expect(canManageProjects("site_supervisor")).toBe(false);
    expect(canManageProjects("accountant")).toBe(false);
    expect(canViewProjectsModule("accountant")).toBe(false);
    expect(canViewProjectsModule("client")).toBe(true);
    expect(canManageEnquiries("office_manager")).toBe(true);
    expect(canManageEnquiries("architect")).toBe(false);
  });

  it("locks out after 5 consecutive failed logins in memory fallback", async () => {
    const authModule = await import("@/lib/portal-auth");
    const email = `locktest-${Date.now()}@example.com`;
    const ip = "203.0.113.42";

    await authModule.clearLoginAttempts(email, ip);
    for (let i = 1; i <= 4; i++) {
      const attempt = await authModule.recordLoginFailure(email, ip);
      expect(attempt.locked).toBe(false);
      expect(attempt.attemptsRemaining).toBe(5 - i);
    }
    const fifth = await authModule.recordLoginFailure(email, ip);
    expect(fifth.locked).toBe(true);
    expect(fifth.attemptsRemaining).toBe(0);

    const status = await authModule.checkLoginLockout(email, ip);
    expect(status.locked).toBe(true);
    expect(status.retryAfterSeconds).toBeGreaterThan(0);

    await authModule.clearLoginAttempts(email, ip);
    const unlocked = await authModule.checkLoginLockout(email, ip);
    expect(unlocked.locked).toBe(false);
  });
});
