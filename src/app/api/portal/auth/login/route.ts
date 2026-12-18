import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient, isSupabaseAuthConfigured } from "@/lib/supabase-ssr";
import {
  checkLoginLockout,
  clearLoginAttempts,
  extractRequestIp,
  PORTAL_ROLES,
  recordLoginFailure,
  SESSION_ACTIVITY_COOKIE,
  SESSION_INACTIVITY_LIMIT_MS,
  writeAuditLog,
  type PortalRole,
} from "@/lib/portal-auth";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

export const runtime = "nodejs";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export async function POST(request: NextRequest) {
  if (!isSupabaseAuthConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        code: "SUPABASE_NOT_CONFIGURED",
        error:
          "Portal authentication is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid login details." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;
  const ip = extractRequestIp(request);
  const userAgent = request.headers.get("user-agent") ?? "";

  const lockout = await checkLoginLockout(email, ip);
  if (lockout.locked) {
    await writeAuditLog({
      email,
      eventType: "failed_login",
      ipAddress: ip,
      userAgent,
      metadata: { reason: "locked_out", retryAfterSeconds: lockout.retryAfterSeconds },
    });
    return NextResponse.json(
      {
        ok: false,
        code: "ACCOUNT_LOCKED",
        error: `Too many failed sign-in attempts. Try again in ${Math.ceil(
          lockout.retryAfterSeconds / 60
        )} minute(s).`,
      },
      {
        status: 423,
        headers: { "Retry-After": String(lockout.retryAfterSeconds) },
      }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Supabase auth client unavailable." },
      { status: 503 }
    );
  }

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    const failure = await recordLoginFailure(email, ip);
    await writeAuditLog({
      email,
      eventType: "failed_login",
      ipAddress: ip,
      userAgent,
      metadata: {
        reason: authError?.message ?? "invalid_credentials",
        locked: failure.locked,
      },
    });

    if (failure.locked) {
      return NextResponse.json(
        {
          ok: false,
          code: "ACCOUNT_LOCKED",
          error:
            "Too many failed sign-in attempts. Account login is temporarily locked for 15 minutes.",
        },
        {
          status: 423,
          headers: { "Retry-After": String(failure.retryAfterSeconds) },
        }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_CREDENTIALS",
        error: `Invalid email or password. ${failure.attemptsRemaining} attempt(s) remaining before temporary lockout.`,
      },
      { status: 401 }
    );
  }

  const user = authData.user;
  const admin = getSupabaseAdminClient();
  const profileClient = admin ?? supabase;

  const { data: profile } = await profileClient
    .from("profiles")
    .select("role, active, display_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile || !profile.active) {
    await supabase.auth.signOut();
    await writeAuditLog({
      userId: user.id,
      email,
      eventType: "failed_login",
      ipAddress: ip,
      userAgent,
      metadata: { reason: "inactive_or_missing_profile" },
    });
    return NextResponse.json(
      {
        ok: false,
        code: "NO_ACTIVE_PROFILE",
        error: "Your portal account is not active or has no assigned role. Contact the owner.",
      },
      { status: 403 }
    );
  }

  await clearLoginAttempts(email, ip);

  const role = profile.role as PortalRole;
  const roleDef = PORTAL_ROLES[role];
  const { data: factorsData } = await supabase.auth.mfa.listFactors();
  const verifiedTotp = (factorsData?.totp ?? []).filter((f) => f.status === "verified");
  const hasVerifiedTotp = verifiedTotp.length > 0;

  await writeAuditLog({
    userId: user.id,
    email,
    eventType: "login",
    ipAddress: ip,
    userAgent,
    metadata: { role, hasVerifiedTotp },
  });

  const res = NextResponse.json({
    ok: true,
    role,
    displayName: profile.display_name,
    requiresMfaChallenge: Boolean(roleDef?.isAdmin && hasVerifiedTotp),
    requiresMfaEnrollment: Boolean(roleDef?.requiresMfa && !hasVerifiedTotp),
  });
  res.cookies.set(SESSION_ACTIVITY_COOKIE, String(Date.now()), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_INACTIVITY_LIMIT_MS / 1000),
  });
  return res;
}
