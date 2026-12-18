"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { createBrowserSupabaseClient } from "@/lib/supabase-browser";

function checkPasswordStrength(password: string): string | null {
  if (password.length < 12) return "Password must be at least 12 characters long.";
  if (!/[A-Z]/.test(password)) return "Include at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Include at least one lowercase letter.";
  if (!/\d/.test(password)) return "Include at least one number.";
  if (!/[^A-Za-z0-9]/.test(password)) return "Include at least one special character.";
  return null;
}

export default function ResetPasswordPage() {
  const [mode, setMode] = useState<"request" | "update">("request");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) {
      setMode("update");
    }
  }, []);

  async function handleRequestReset(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus(null);
    setLoading(true);

    try {
      const supabase = createBrowserSupabaseClient();
      if (!supabase) {
        setError("Supabase authentication is not configured yet.");
        return;
      }

      const redirectTo = `${window.location.origin}/portal/reset-password`;
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo,
      });

      if (resetErr) {
        setError(resetErr.message);
        return;
      }

      await fetch("/api/portal/auth/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventType: "password_reset_requested", email: email.trim() }),
      });

      setStatus("If that email belongs to an active account, a reset link has been sent.");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdatePassword(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus(null);

    const strengthError = checkPasswordStrength(newPassword);
    if (strengthError) {
      setError(strengthError);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      if (!supabase) {
        setError("Supabase authentication is not configured yet.");
        return;
      }

      const { error: updateErr } = await supabase.auth.updateUser({ password: newPassword });
      if (updateErr) {
        setError(updateErr.message);
        return;
      }
      setStatus("Password updated cleanly. You may now sign in with your new password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-warm-ivory flex flex-col justify-center py-12 px-page-margin-mobile md:px-page-margin">
      <div className="max-w-lg w-full mx-auto flex flex-col gap-8">
        <div className="flex justify-center">
          <Link href="/" aria-label="SUNSHINE INFRA – home." className="inline-flex">
            <BrandLogo variant="primary" size="header" decorative />
          </Link>
        </div>

        <div className="bg-sand-linen border border-outline-variant border-t-2 border-t-champagne-gold p-6 sm:p-10 flex flex-col gap-6">
          <h1 className="font-headline text-headline-md text-on-surface">
            {mode === "request" ? "Reset Portal Password" : "Set Strong Password"}
          </h1>

          {status && (
            <div role="status" className="bg-warm-ivory border-l-4 border-champagne-gold p-4 text-body-sm">
              {status}
            </div>
          )}
          {error && (
            <div role="alert" className="bg-warm-ivory border-l-4 border-matte-black p-4 text-body-sm text-red-900">
              {error}
            </div>
          )}

          {mode === "request" ? (
            <form onSubmit={handleRequestReset} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="reset-email" className="font-label text-label-md uppercase">
                  Account Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] bg-matte-black text-warm-ivory px-6 py-3.5 font-label text-label-md uppercase hover:bg-champagne-gold hover:text-on-accent"
              >
                {loading ? "Sending..." : "Send Password Reset Link"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleUpdatePassword} className="flex flex-col gap-5">
              <p className="font-body text-body-sm text-on-surface-variant">
                Minimum 12 characters with uppercase, lowercase, number, and symbol.
              </p>
              <div className="flex flex-col gap-2">
                <label htmlFor="new-password" className="font-label text-label-md uppercase">
                  New Password
                </label>
                <input
                  id="new-password"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="confirm-password" className="font-label text-label-md uppercase">
                  Confirm New Password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-3 font-body text-body-md"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] bg-matte-black text-warm-ivory px-6 py-3.5 font-label text-label-md uppercase hover:bg-champagne-gold hover:text-on-accent"
              >
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          )}

          <Link href="/portal/login" className="font-label text-label-sm uppercase text-antique-gold underline">
            Back to Portal Login
          </Link>
        </div>
      </div>
    </div>
  );
}
