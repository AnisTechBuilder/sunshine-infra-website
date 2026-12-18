import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

function isUnset(val: string | undefined): boolean {
  if (!val) return true;
  const trimmed = val.trim().toLowerCase();
  return trimmed === "" || trimmed.includes("your-project-ref") || trimmed.includes("your-supabase");
}

export function isSupabaseAuthConfigured(): boolean {
  return (
    !isUnset(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    !isUnset(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export async function createServerSupabaseClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseAuthConfigured()) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim(),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Cookie writes inside Server Components are ignored cleanly;
            // middleware and Route Handlers handle session cookie refreshes.
          }
        },
      },
    }
  );
}
