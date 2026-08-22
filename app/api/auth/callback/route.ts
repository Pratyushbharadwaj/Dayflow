import { createClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";
import { getDefaultDashboardForRole, sanitizeRole } from "@/lib/auth/permissions";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next");

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      if (next) {
        return NextResponse.redirect(`${origin}${next}`);
      }
      const role = sanitizeRole(data.user.user_metadata?.role);
      const dashboard = getDefaultDashboardForRole(role);
      return NextResponse.redirect(`${origin}${dashboard}`);
    }
  }

  // If error or code missing, redirect to sign-in with error query
  return NextResponse.redirect(`${origin}/sign-in?error=verification_failed`);
}
