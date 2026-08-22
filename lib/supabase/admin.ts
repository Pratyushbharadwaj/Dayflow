import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient as createServerClient } from "./server";

/**
 * Checks if the application is connected to a live Supabase instance (Cloud or Local).
 */
export function isSupabaseConfigured(): boolean {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    supabaseUrl &&
    anonKey &&
    !supabaseUrl.includes("placeholder") &&
    anonKey !== "placeholder-anon-key" &&
    anonKey !== "mock-anon-key-dayflow-2026"
  );
}

/**
 * Checks if the service role key is available on the server.
 */
export function isServiceRoleConfigured(): boolean {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(
    isSupabaseConfigured() &&
    serviceRoleKey &&
    serviceRoleKey !== "mock-service-role-key-dayflow-2026"
  );
}

/**
 * Creates an administrative Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Strictly used on the server for registration, administrative provisioning, and cross-table operations.
 */
export async function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && serviceRoleKey && isServiceRoleConfigured()) {
    return createSupabaseClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return await createServerClient();
}
