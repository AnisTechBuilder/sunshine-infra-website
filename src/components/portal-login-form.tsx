"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase-browser";

interface PortalLoginFormProps {
  supabaseConfigured: boolean;
  initialReason?: string;
  initialMfaState?: {
    needsChallenge: boolean;
    needsEnrollment: boolean;
  };
}

export function PortalLoginForm({
  supabaseConfigured,
  initialReason,
  initialMfaState,
}: PortalLoginFormProps) {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"credentials" | "mfa-challenge" | "mfa-enroll">(
    initialMfaState?.needsEnrollment
      ? "mfa-enroll"
      : initialMfaState?.needsChallenge
      ? "mfa-challenge"
      : "credentials"
  );
  const [totpCode, setTotpCode] = useState("");
  const [enrollData, setEnrollData] = useState<{
    factorId: string;
    qrCode: string;
    secret: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startMfaEnrollment() {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    const { data, error: enrollError } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "SUNSHINE INFRA Authenticator",
    });
    if (enrollError || !data) {
      setError(enrollError?.message ?? "Could not start MFA setup.");
      return;
    }
    setEnrollData({
      factorId: data.id,
      qrCode: data.totp.qr_code,
      secret: data.totp.secret,
    });
    setStep("mfa-enroll");
  }

  async function handleCredentialsSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/portal/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
        requiresMfaChallenge?: boolean;
        requiresMfaEnrollment?: boolean;
      };

      if (!response.ok || !result.ok) {
        setError(result.error ?? "Sign-in failed.");
        return;
      }

      if (result.requiresMfaEnrollment) {
        await startMfaEnrollment();
        return;
      }

      if (result.requiresMfaChallenge) {
        setStep("mfa-challenge");
        return;
      }

      router.push("/portal");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleMfaVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createBrowserSupabaseClient();
      if (!supabase) {
        setError("Supabase client not configured.");
        return;
      }

      let factorId = enrollData?.factorId;
      if (!factorId) {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const totp = (factors?.totp ?? []).find((f) => f.status === "verified");
        factorId = totp?.id;
      }

      if (!factorId) {
        setError("No TOTP factor found for this account.");
        return;
      }

      const { data: challenge, error: challengeErr } = await supabase.auth.mfa.challenge({
        factorId,
      });
      if (challengeErr || !challenge) {
        setError(challengeErr?.message ?? "Could not start MFA challenge.");
        return;
      }

      const { error: verifyErr } = await supabase.auth.mfa.verify({
        factorId,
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
        body: JSON.stringify({
          eventType: step === "mfa-enroll" ? "mfa_enrolled" : "mfa_verified",
        }),
      });

      router.push("/portal");
      router.refresh();
    } catch {
      setError("Could not verify authenticator code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-sand-linen border border-outline-variant border-t-2 border-t-champagne-gold p-6 sm:p-10 flex flex-col gap-6">
      <div className="flex items-center gap-3 text-antique-gold">
        {step === "credentials" ? (
          <Lock className="w-5 h-5" aria-hidden="true" />
        ) : (
          <ShieldCheck className="w-5 h-5" aria-hidden="true" />
        )}
        <span className="font-label text-label-md uppercase">
          {step === "credentials"
            ? "Studio Management Portal"
            : step === "mfa-enroll"
            ? "Two-Factor Setup Required (Owner)"
            : "Two-Factor Verification"}
        </span>
      </div>

      {!supabaseConfigured && (
        <div
          role="note"
          className="bg-warm-ivory border-l-4 border-champagne-gold p-4 text-body-sm text-on-surface"
        >
          <p className="font-label text-label-sm uppercase text-antique-gold mb-1">
            Database Not Configured Yet
          </p>
          <p className="text-on-surface-variant">
            Supabase authentication is waiting for <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and the server-side Supabase credential in
            your environment variables.
          </p>
        </div>
      )}

      {initialReason === "timeout" && (
        <div
          role="status"
          className="bg-warm-ivory border-l-4 border-champagne-gold p-4 text-body-sm text-on-surface"
        >
          Your session was signed out after 30 minutes of inactivity. Please sign in again.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="bg-warm-ivory border-l-4 border-matte-black p-4 text-body-sm text-red-900"
        >
          {error}
        </div>
      )}

      {step === "credentials" && (
        <form onSubmit={handleCredentialsSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="portal-email" className="font-label text-label-md uppercase">
              Email Address
            </label>
            <input
              id="portal-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@sunshineinfra.com"
              className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface focus:outline-none focus:border-champagne-gold"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="portal-password" className="font-label text-label-md uppercase">
              Password
            </label>
            <input
              id="portal-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 12 characters"
              className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md text-on-surface focus:outline-none focus:border-champagne-gold"
            />
            <div className="flex justify-end">
              <Link
                href="/portal/reset-password"
                className="font-body text-body-sm text-antique-gold hover:underline min-h-[32px] inline-flex items-center"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !supabaseConfigured}
            className="w-full min-h-[48px] bg-matte-black text-warm-ivory px-6 py-3.5 font-label text-label-lg uppercase transition-colors hover:bg-champagne-gold hover:text-on-accent disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In to Portal"}
          </button>
        </form>
      )}

      {(step === "mfa-challenge" || step === "mfa-enroll") && (
        <form onSubmit={handleMfaVerify} className="flex flex-col gap-5">
          {step === "mfa-enroll" && !enrollData && (
            <button
              type="button"
              onClick={() => void startMfaEnrollment()}
              className="w-full min-h-[44px] bg-champagne-gold text-on-accent px-6 py-3 font-label text-label-md uppercase"
            >
              Generate Authenticator QR Code
            </button>
          )}

          {step === "mfa-enroll" && enrollData && (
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
          )}

          <div className="flex flex-col gap-2">
            <label htmlFor="portal-totp" className="font-label text-label-md uppercase">
              6-Digit Authenticator Code
            </label>
            <input
              id="portal-totp"
              name="totp"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-lg tracking-widest text-center text-on-surface focus:outline-none focus:border-champagne-gold"
            />
          </div>

          <button
            type="submit"
            disabled={loading || totpCode.length !== 6}
            className="w-full min-h-[48px] bg-matte-black text-warm-ivory px-6 py-3.5 font-label text-label-lg uppercase transition-colors hover:bg-champagne-gold hover:text-on-accent disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify Code & Continue"}
          </button>
        </form>
      )}

      <div className="border-t border-outline-variant pt-4 flex items-center justify-between text-body-sm text-on-surface-variant">
        <span>30-minute inactivity timeout enforced</span>
        <Link href="/" className="text-on-surface hover:text-antique-gold underline">
          Return to Public Site
        </Link>
      </div>
    </div>
  );
}
