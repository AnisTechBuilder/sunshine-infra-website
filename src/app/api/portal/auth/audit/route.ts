import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase-ssr";
import { extractRequestIp, writeAuditLog } from "@/lib/portal-auth";

export const runtime = "nodejs";

const auditSchema = z.object({
  eventType: z.enum(["mfa_enrolled", "mfa_verified", "password_reset_requested"]),
  email: z.string().email().optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const parsed = auditSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;

  await writeAuditLog({
    userId: user?.id ?? null,
    email: user?.email ?? parsed.data.email ?? null,
    eventType: parsed.data.eventType,
    ipAddress: extractRequestIp(request),
    userAgent: request.headers.get("user-agent") ?? "",
  });

  return NextResponse.json({ ok: true });
}
