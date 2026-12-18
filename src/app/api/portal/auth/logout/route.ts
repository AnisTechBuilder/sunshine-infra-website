import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-ssr";
import { extractRequestIp, SESSION_ACTIVITY_COOKIE, writeAuditLog } from "@/lib/portal-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const ip = extractRequestIp(request);
  const userAgent = request.headers.get("user-agent") ?? "";

  let reason = "manual";
  try {
    const body = (await request.json()) as { reason?: string };
    if (body?.reason === "timeout") reason = "timeout";
  } catch {
    // Optional JSON body
  }

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await writeAuditLog({
        userId: user.id,
        email: user.email ?? null,
        eventType: reason === "timeout" ? "session_timeout" : "logout",
        ipAddress: ip,
        userAgent,
      });
    }

    await supabase.auth.signOut();
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_ACTIVITY_COOKIE);
  return res;
}
