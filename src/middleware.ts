import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const SESSION_ACTIVITY_COOKIE = "si_last_activity";
const SESSION_INACTIVITY_LIMIT_MS = 30 * 60 * 1000;

function isUnset(val: string | undefined): boolean {
  if (!val) return true;
  const trimmed = val.trim().toLowerCase();
  return trimmed === "" || trimmed.includes("your-project-ref") || trimmed.includes("your-supabase");
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let response = NextResponse.next({ request });

  // Prevent search indexing on every /portal* route
  if (pathname.startsWith("/portal")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (isUnset(url) || isUnset(anonKey)) {
    return response;
  }

  const supabase = createServerClient(url!.trim(), anonKey!.trim(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        if (pathname.startsWith("/portal")) {
          response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
        }
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthPage =
    pathname === "/portal/login" || pathname === "/portal/reset-password";
  const isAuthApi = pathname.startsWith("/api/portal/auth/");

  if (pathname.startsWith("/portal") && !isAuthPage && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/portal/login";
    const redirectResponse = NextResponse.redirect(loginUrl);
    redirectResponse.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return redirectResponse;
  }

  if (user && !isAuthPage && !isAuthApi) {
    const lastActivityRaw = request.cookies.get(SESSION_ACTIVITY_COOKIE)?.value;
    const now = Date.now();
    if (lastActivityRaw) {
      const lastActivity = Number(lastActivityRaw);
      if (Number.isFinite(lastActivity) && now - lastActivity > SESSION_INACTIVITY_LIMIT_MS) {
        await supabase.auth.signOut();
        if (pathname.startsWith("/api/")) {
          const timeoutJson = NextResponse.json(
            { ok: false, code: "SESSION_TIMEOUT", error: "Session expired due to inactivity." },
            { status: 401 }
          );
          timeoutJson.cookies.delete(SESSION_ACTIVITY_COOKIE);
          return timeoutJson;
        }
        const timeoutUrl = request.nextUrl.clone();
        timeoutUrl.pathname = "/portal/login";
        timeoutUrl.searchParams.set("reason", "timeout");
        const redirectResponse = NextResponse.redirect(timeoutUrl);
        redirectResponse.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
        redirectResponse.cookies.delete(SESSION_ACTIVITY_COOKIE);
        return redirectResponse;
      }
    }

    response.cookies.set(SESSION_ACTIVITY_COOKIE, String(now), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: Math.floor(SESSION_INACTIVITY_LIMIT_MS / 1000),
    });
  }

  return response;
}

export const config = {
  matcher: ["/portal/:path*", "/api/portal/:path*"],
};
