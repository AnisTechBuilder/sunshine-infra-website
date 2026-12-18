import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

function isUnset(val: string | undefined): boolean {
  if (!val) return true;
  const trimmed = val.trim().toLowerCase();
  return trimmed === "" || trimmed.includes("your-project-ref") || trimmed.includes("your-supabase");
}

export function isBrowserSupabaseConfigured(): boolean {
  return (
    !isUnset(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    !isUnset(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export function createBrowserSupabaseClient(): SupabaseClient | null {
  if (!isBrowserSupabaseConfigured()) {
    return null;
  }

  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim()
  );
}
