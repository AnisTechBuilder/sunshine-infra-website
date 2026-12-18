import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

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

  if (pathname.startsWith("/portal") && !isAuthPage && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/portal/login";
    const redirectResponse = NextResponse.redirect(loginUrl);
    redirectResponse.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: ["/portal/:path*", "/api/portal/:path*"],
};
