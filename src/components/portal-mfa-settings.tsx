"use client";

import { useState, type FormEvent } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase-browser";

interface PortalMfaSettingsProps {
  dbConfigured: boolean;
  hasVerifiedTotp: boolean;
  requiresMfa: boolean;
  roleLabel: string;
  allowedModules: string[];
}

export function PortalMfaSettings({
  dbConfigured,
  hasVerifiedTotp: initialVerified,
  requiresMfa,
  roleLabel,
  allowedModules,
}: PortalMfaSettingsProps) {
  const [hasVerifiedTotp, setHasVerifiedTotp] = useState(initialVerified);
  const [enrollData, setEnrollData] = useState<{
    factorId: string;
    qrCode: string;
    secret: string;
  } | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function handleStartEnrollment() {
    setError(null);
    setStatus(null);
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setError("Supabase authentication is not configured yet.");
      return;
    }

    setLoading(true);
    try {
      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "SUNSHINE INFRA Authenticator",
      });
      if (enrollError || !data) {
        setError(enrollError?.message ?? "Unable to initialize TOTP enrollment.");
        return;
      }
      setEnrollData({
        factorId: data.id,
        qrCode: data.totp.qr_code,
        secret: data.totp.secret,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyEnrollment(e: FormEvent) {
    e.preventDefault();
    if (!enrollData) return;
    setError(null);
    setStatus(null);

    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    setLoading(true);
    try {
      const { data: challenge, error: challengeErr } = await supabase.auth.mfa.challenge({
        factorId: enrollData.factorId,
      });
      if (challengeErr || !challenge) {
        setError(challengeErr?.message ?? "Could not start verification challenge.");
        return;
      }

      const { error: verifyErr } = await supabase.auth.mfa.verify({
        factorId: enrollData.factorId,
        challengeId: challenge.id,
        code: totpCode.trim(),
      });
      if (verifyErr) {
        setError("Invalid authenticator code. Please try again.");
        return;
      }

      await fetch("/api/portal/auth/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventType: "mfa_enrolled" }),
      });

      setHasVerifiedTotp(true);
      setEnrollData(null);
      setTotpCode("");
      setStatus("Two-factor authentication (TOTP) is now active on your account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 border-b border-outline-variant pb-6">
        <span className="font-label text-label-md uppercase text-antique-gold">
          Account &amp; Access Control
        </span>
        <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.15] text-on-surface">
          Security &amp; Two-Factor Authentication
        </h1>
      </div>

      {error && (
        <div role="alert" className="bg-sand-linen border-l-4 border-matte-black p-4 text-body-sm text-red-900">
          {error}
        </div>
      )}
      {status && (
        <div role="status" className="bg-sand-linen border-l-4 border-champagne-gold p-4 text-body-sm">
          {status}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-sand-linen border border-outline-variant border-t-2 border-t-champagne-gold p-6 sm:p-8 flex flex-col gap-5">
          <div className="flex items-center gap-3 text-antique-gold">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            <h2 className="font-headline text-headline-sm text-on-surface">
              TOTP Authenticator MFA
            </h2>
          </div>

          <p className="font-body text-body-sm text-on-surface-variant">
            {requiresMfa
              ? "Mandatory for the Owner / Super Admin role. A 6-digit authenticator code is required on every sign-in."
              : "Supported across all internal studio roles. Enable TOTP to require a 6-digit authenticator code at sign-in."}
          </p>

          <div className="bg-warm-ivory border border-outline-variant p-4 flex items-center justify-between gap-4">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              MFA Status
            </span>
            <span
              className={`px-3 py-1 font-label text-label-sm uppercase border ${
                hasVerifiedTotp
                  ? "border-champagne-gold bg-champagne-gold/20 text-on-surface"
                  : "border-outline-variant text-on-surface-variant"
              }`}
            >
              {hasVerifiedTotp ? "Enabled (Verified)" : "Not Enrolled"}
            </span>
          </div>

          {!hasVerifiedTotp && !enrollData && (
            <button
              type="button"
              disabled={!dbConfigured || loading}
              onClick={() => void handleStartEnrollment()}
              className="self-start min-h-[44px] bg-matte-black text-warm-ivory px-6 py-3 font-label text-label-md uppercase hover:bg-champagne-gold hover:text-on-accent disabled:opacity-50"
            >
              {loading ? "Preparing..." : "Enable Authenticator App (TOTP)"}
            </button>
          )}

          {enrollData && (
            <form onSubmit={handleVerifyEnrollment} className="flex flex-col gap-4 pt-2">
              <div className="bg-warm-ivory border border-outline-variant p-4 flex flex-col items-center gap-3 text-center">
                <p className="font-body text-body-sm text-on-surface">
                  Scan this QR code with Google Authenticator, Authy, or 1Password:
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={enrollData.qrCode}
                  alt="TOTP Authenticator QR code"
                  className="w-44 h-44 bg-white p-2 border border-outline-variant"
                />
                <p className="font-body text-body-sm text-on-surface-variant break-all">
                  Manual key: <code>{enrollData.secret}</code>
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="mfa-verify-code" className="font-label text-label-sm uppercase">
                  Enter 6-Digit Verification Code
                </label>
                <input
                  id="mfa-verify-code"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-2.5 text-center tracking-widest"
                />
              </div>
              <button
                type="submit"
                disabled={loading || totpCode.length !== 6}
                className="min-h-[44px] bg-matte-black text-warm-ivory px-6 py-3 font-label text-label-md uppercase hover:bg-champagne-gold hover:text-on-accent disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Confirm & Activate MFA"}
              </button>
            </form>
          )}
        </section>

        <section className="bg-sand-linen/60 border border-outline-variant p-6 sm:p-8 flex flex-col gap-5">
          <div className="flex items-center gap-3 text-antique-gold">
            <KeyRound className="w-5 h-5" aria-hidden="true" />
            <h2 className="font-headline text-headline-sm text-on-surface">
              Role Permissions &amp; Session Policy
            </h2>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Assigned Role
            </span>
            <p className="font-headline text-headline-sm text-on-surface">{roleLabel}</p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Authorized Modules
            </span>
            <div className="flex flex-wrap gap-2">
              {allowedModules.map((mod) => (
                <span
                  key={mod}
                  className="px-2.5 py-1 bg-warm-ivory border border-outline-variant font-label text-label-sm uppercase"
                >
                  {mod.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          </div>

          <div className="border-t border-outline-variant pt-4 font-body text-body-sm text-on-surface-variant flex flex-col gap-1.5">
            <p>Session inactivity timeout: 30 minutes (enforced client &amp; server-side).</p>
            <p>Account lockout: 5 failed login attempts trigger a 15-minute cooldown.</p>
            <p>Password policy: Minimum 12 characters with mixed case, number, and symbol.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
