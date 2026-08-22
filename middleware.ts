import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { sanitizeRole, canAccessAdminRoute, getDefaultDashboardForRole } from "@/lib/auth/permissions";

interface CookieToSet {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  let user = null;
  let userRole = null;

  try {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    user = authUser;
    userRole = user ? sanitizeRole(user.user_metadata?.role) : null;
  } catch {
    // Supabase auth check failed / mock mode
  }

  // Check fallback dev session cookie if not found in Supabase Auth
  if (!user) {
    const devCookie = request.cookies.get("dayflow-session");
    if (devCookie?.value) {
      try {
        const parsed = JSON.parse(devCookie.value);
        if (parsed && parsed.email && parsed.role) {
          user = { id: parsed.id || "dev-user", email: parsed.email };
          userRole = sanitizeRole(parsed.role);
        }
      } catch {
        // Invalid cookie format
      }
    }
  }

  const { pathname } = request.nextUrl;

  // 1. If user is authenticated and visits auth routes (/sign-in, /sign-up), redirect to appropriate dashboard
  const isAuthPage = pathname === "/sign-in" || pathname.startsWith("/sign-in/") ||
                     pathname === "/sign-up" || pathname.startsWith("/sign-up/");
  if (user && isAuthPage) {
    const targetDashboard = getDefaultDashboardForRole(userRole);
    return NextResponse.redirect(new URL(targetDashboard, request.url));
  }

  // 2. Protected admin routes (/admin/* or /dashboard/admin/*)
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/") ||
                       pathname === "/dashboard/admin" || pathname.startsWith("/dashboard/admin/");
  if (isAdminRoute) {
    if (!user) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
    if (!canAccessAdminRoute(userRole)) {
      // Role violation: employee cannot access admin workspace
      return NextResponse.redirect(new URL("/dashboard/employee", request.url));
    }
  }

  // 3. Protected employee routes (/employee/* or /dashboard/employee/*)
  const isEmployeeRoute = pathname === "/employee" || pathname.startsWith("/employee/") ||
                          pathname === "/dashboard/employee" || pathname.startsWith("/dashboard/employee/");
  if (isEmployeeRoute) {
    if (!user) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/sign-in",
    "/sign-up",
    "/verify-email",
    "/admin/:path*",
    "/employee/:path*",
    "/dashboard/:path*",
    "/api/auth/:path*",
  ],
};
