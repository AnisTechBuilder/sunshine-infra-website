import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function isPlaceholderValue(value: string | undefined): boolean {
  if (!value) return true;
  const normalized = value.trim().toLowerCase();
  return (
    normalized === "" ||
    normalized.includes("your-project-ref") ||
    normalized.includes("your-supabase-") ||
    normalized === "placeholder"
  );
}

export function isSupabaseServerConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return !isPlaceholderValue(url) && !isPlaceholderValue(serviceKey);
}

/**
 * Returns a server-only Supabase admin client authenticated with SUPABASE_SERVICE_ROLE_KEY.
 * Returns null when environment variables have not yet been configured.
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  if (!isSupabaseServerConfigured()) {
    return null;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
