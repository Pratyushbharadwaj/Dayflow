import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isUUID } from "@/lib/utils";
import { UserRole } from "@/types";
import { sanitizeRole, canAccessAdminRoute } from "./permissions";
import {
  getEmployeeById,
  getEmployeeByAuthUserId,
  createEmployeeRecord,
} from "@/lib/repositories/employee";

export interface AuthSessionUser {
  id: string;
  email: string;
  role: UserRole;
  employeeId: string;
  loginId?: string;
  name?: string;
  emailConfirmed: boolean;
}

export async function getCurrentUser(): Promise<AuthSessionUser | null> {
  // 1. Check live Supabase session
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (!error && user) {
      const metadata = user.user_metadata || {};
      const metadataRole = sanitizeRole(metadata.role);
      const metadataEmployeeId = metadata.employee_id || metadata.employeeId;
      const metadataName = metadata.name || metadata.full_name || user.email?.split("@")[0] || "User";

      // Lookup linked employee from the database
      let employee = await getEmployeeByAuthUserId(user.id);
      if (!employee && metadataEmployeeId) {
        employee = await getEmployeeById(metadataEmployeeId);
      }
      if (!employee && user.email) {
        employee = await getEmployeeById(user.email);
      }

      // If found by email/loginId but auth_user_id is missing or out of sync, link it
      if (employee && employee.authUserId !== user.id && isUUID(user.id) && isServiceRoleConfigured()) {
        try {
          const adminClient = await createAdminClient();
          await adminClient.from("employees").update({ auth_user_id: user.id }).eq("id", employee.id);
          employee.authUserId = user.id;
        } catch {
          // Non-blocking sync attempt
        }
      }

      // If employee record is not yet in the database, create and link it
      if (!employee) {
        employee = await createEmployeeRecord({
          authUserId: user.id,
          loginId: metadataEmployeeId || `OI${user.id.slice(0, 8).toUpperCase()}`,
          name: metadataName,
          email: user.email || "",
          role: metadataRole,
        });
      }

      const canonicalEmployeeId = employee.id;
      const canonicalRole = employee.role || metadataRole;

      return {
        id: canonicalEmployeeId,
        email: employee.email || user.email || "",
        role: canonicalRole,
        employeeId: canonicalEmployeeId,
        loginId: employee.loginId || metadataEmployeeId,
        name: employee.name || metadataName,
        emailConfirmed: Boolean(user.confirmed_at || user.email_confirmed_at),
      };
    }
  } catch {
    // Supabase auth client failed or mock mode
  }

  // 2. Check local dev session cookie fallback
  try {
    const cookieStore = await cookies();
    const devSession = cookieStore.get("dayflow-session");
    if (devSession?.value) {
      const parsed = JSON.parse(devSession.value);
      if (parsed && parsed.email && parsed.role) {
        // Resolve canonical employee from persistent store to ensure matching UUID
        let matchedEmployee = await getEmployeeById(parsed.employeeId || parsed.id || parsed.email);
        if (!matchedEmployee && parsed.loginId) {
          matchedEmployee = await getEmployeeById(parsed.loginId);
        }

        const canonicalId = matchedEmployee ? matchedEmployee.id : (parsed.employeeId || parsed.id || "emp-001");
        const canonicalRole = matchedEmployee ? matchedEmployee.role : sanitizeRole(parsed.role);
        const canonicalLoginId = matchedEmployee ? matchedEmployee.loginId : parsed.loginId;
        const canonicalName = matchedEmployee ? matchedEmployee.name : parsed.name;

        return {
          id: canonicalId,
          email: parsed.email,
          role: canonicalRole,
          employeeId: canonicalId,
          loginId: canonicalLoginId,
          name: canonicalName || parsed.email.split("@")[0],
          emailConfirmed: true,
        };
      }
    }
  } catch {
    // Context without headers/cookies
  }

  return null;
}

export async function requireAuth(): Promise<AuthSessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }
  return user;
}

export async function requireAdminOrHr(): Promise<AuthSessionUser> {
  const user = await requireAuth();
  if (!canAccessAdminRoute(user.role)) {
    redirect("/dashboard/employee");
  }
  return user;
}

export async function requireEmployee(): Promise<AuthSessionUser> {
  return await requireAuth();
}
