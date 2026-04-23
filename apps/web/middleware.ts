import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@bridgr/types";

const PUBLIC_PATHS = ["/", "/sign-in", "/sign-up", "/onboarding", "/planner", "/creator/apply"];

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.includes(pathname)) return true;
  if (pathname.startsWith("/(public)") || pathname.startsWith("/api/auth") || pathname.startsWith("/api/planner") || pathname.startsWith("/api/creator-planner"))
    return true;
  if (pathname.startsWith("/product/") || pathname.startsWith("/api/products/") || pathname.startsWith("/api/creators/") || pathname.startsWith("/api/pool") || pathname.startsWith("/api/inngest") || pathname.startsWith("/api/cycles") || pathname.startsWith("/cycles/") || pathname.startsWith("/r/") || pathname.startsWith("/api/affiliate/") || pathname.startsWith("/print/"))
    return true;
  // Static assets and Next.js internals
  if (pathname.startsWith("/_next") || pathname.startsWith("/favicon"))
    return true;
  return false;
}

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          supabaseResponse = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            supabaseResponse.cookies.set(name, value, options);
          }
        },
      },
    }
  );

  // Refresh the session so it stays alive
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  if (isPublicPath(pathname)) {
    return supabaseResponse;
  }

  // Protected route: redirect unauthenticated users to sign-in
  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    return NextResponse.redirect(url);
  }

  // Fetch role from the users table
  const { data: dbUser } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = dbUser?.role ?? null;

  // No role yet: redirect to onboarding (unless already there)
  if (!role && pathname !== "/onboarding") {
    const url = request.nextUrl.clone();
    url.pathname = "/onboarding";
    return NextResponse.redirect(url);
  }

  // Role-based route protection
  if (pathname.startsWith("/brand") && role !== "brand" && role !== "manager") {
    const url = request.nextUrl.clone();
    url.pathname = role === "creator" ? "/creator/dashboard" : "/";
    return NextResponse.redirect(url);
  }

  const isPublicCreatorPath =
    pathname === "/creator/apply" ||
    /^\/creator\/[^/]+$/.test(pathname);

  if (
    pathname.startsWith("/creator") &&
    !isPublicCreatorPath &&
    role !== "creator" &&
    role !== "manager"
  ) {
    const url = request.nextUrl.clone();
    url.pathname = role === "brand" ? "/brand/dashboard" : "/";
    return NextResponse.redirect(url);
  }

  // Manager routes: return 404 for non-managers (fail closed, don't leak existence)
  if (pathname.startsWith("/admin") && role !== "manager") {
    const url = request.nextUrl.clone();
    url.pathname = "/not-found";
    return NextResponse.rewrite(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
