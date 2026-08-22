"use server";

import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignUpSchema, SignInSchema } from "@/lib/validation/auth";
import { getDefaultDashboardForRole, sanitizeRole } from "./permissions";
import { createEmployeeRecord, getAllEmployees, getEmployeeById } from "@/lib/repositories/employee";
import { AuthSessionUser } from "./session";

export interface AuthActionResult {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  requiresVerification?: boolean;
  email?: string;
}

export async function signUpAction(
  _prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  const rawData: Record<string, unknown> = {
    employeeId: formData.get("employeeId"),
    name: formData.get("name") || undefined,
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  };

  const validationResult = SignUpSchema.safeParse(rawData);
  if (!validationResult.success) {
    const fieldErrors = validationResult.error.flatten().fieldErrors;
    const firstErrorMessage =
      Object.values(fieldErrors)[0]?.[0] || "Invalid signup details provided.";
    return {
      success: false,
      error: firstErrorMessage,
      fieldErrors,
    };
  }

  const { employeeId, name, email, password, role } = validationResult.data;

  // 1. Attempt Supabase Auth signup
  let isFetchError = false;
  try {
    const supabase = await createClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${appUrl}/api/auth/callback`,
        data: {
          employee_id: employeeId,
          role,
          name: name || email.split("@")[0],
        },
      },
    });

    if (error) {
      const msg = (error.message || "").toLowerCase();
      if (msg.includes("fetch") || msg.includes("network") || msg.includes("failed to fetch") || msg.includes("enotfound") || msg.includes("econnrefused")) {
        isFetchError = true;
      } else {
        return {
          success: false,
          error: error.message || "Failed to create account. Please try again.",
        };
      }
    } else {
      // Create associated employee profile record in the database
      await createEmployeeRecord({
        loginId: employeeId,
        authUserId: data?.user?.id,
        role,
        name: name || email.split("@")[0],
        email,
      });

      // Check if email verification is required by Supabase
      if (data?.user && (!data.session || !data.user.confirmed_at)) {
        return {
          success: true,
          requiresVerification: true,
          email,
        };
      }

      const userRole = sanitizeRole(role);
      const redirectPath = getDefaultDashboardForRole(userRole);
      redirect(redirectPath);
    }
  } catch (err: unknown) {
    if (
      err &&
      typeof err === "object" &&
      "digest" in err &&
      typeof (err as { digest: string }).digest === "string" &&
      (err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
    ) {
      throw err;
    }
    const errMessage = (err instanceof Error ? err.message : String(err)).toLowerCase();
    if (errMessage.includes("fetch") || errMessage.includes("enotfound") || errMessage.includes("econnrefused")) {
      isFetchError = true;
    } else {
      return {
        success: false,
        error: "An unexpected error occurred during signup. Please try again.",
      };
    }
  }

  // 2. Fallback when Supabase endpoint is in local mock mode or unreachable
  if (isFetchError) {
    const userRole = sanitizeRole(role);
    const createdEmployee = await createEmployeeRecord({
      loginId: employeeId,
      authUserId: `user-${employeeId.toLowerCase()}`,
      role: userRole,
      name: name || email.split("@")[0],
      email,
    });

    const sessionUser: AuthSessionUser = {
      id: createdEmployee.id,
      email,
      role: userRole,
      employeeId: createdEmployee.id,
      loginId: employeeId,
      name: createdEmployee.name || "User",
      emailConfirmed: true,
    };

    try {
      const cookieStore = await cookies();
      cookieStore.set("dayflow-session", JSON.stringify(sessionUser), {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
      });
    } catch {
      // Request context without cookies
    }

    const redirectPath = getDefaultDashboardForRole(userRole);
    redirect(redirectPath);
  }

  return {
    success: false,
    error: "Failed to create account. Please try again.",
  };
}

export async function signInAction(
  _prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  const rawData = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const validationResult = SignInSchema.safeParse(rawData);
  if (!validationResult.success) {
    const fieldErrors = validationResult.error.flatten().fieldErrors;
    const firstErrorMessage =
      Object.values(fieldErrors)[0]?.[0] || "Please provide valid login credentials.";
    return {
      success: false,
      error: firstErrorMessage,
      fieldErrors,
    };
  }

  const rawIdentifier = validationResult.data.email.trim();
  const password = validationResult.data.password;

  // Resolve Login ID to Auth Email if identifier is not an email
  let authEmail = rawIdentifier;
  if (!rawIdentifier.includes("@")) {
    const employee = await getEmployeeById(rawIdentifier);
    if (!employee) {
      return {
        success: false,
        error: `No employee profile found for Login ID "${rawIdentifier}". Please check your credentials or contact HR.`,
      };
    }
    authEmail = employee.email;
  }

  let isFetchError = false;
  let redirectPath = "/dashboard/employee";
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: authEmail,
      password,
    });

    if (!error && data.user) {
      const role = sanitizeRole(data.user.user_metadata?.role);
      redirectPath = getDefaultDashboardForRole(role);
      redirect(redirectPath);
    }

    if (error) {
      const msg = (error.message || "").toLowerCase();
      if (msg.includes("fetch") || msg.includes("network") || msg.includes("failed to fetch") || msg.includes("enotfound") || msg.includes("econnrefused")) {
        isFetchError = true;
      } else {
        return {
          success: false,
          error: "Incorrect Email/Login ID or password. Please verify your credentials and try again.",
        };
      }
    }
  } catch (err: unknown) {
    if (
      err &&
      typeof err === "object" &&
      "digest" in err &&
      typeof (err as { digest: string }).digest === "string" &&
      (err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
    ) {
      throw err;
    }
    const errMessage = (err instanceof Error ? err.message : String(err)).toLowerCase();
    if (errMessage.includes("fetch") || errMessage.includes("enotfound") || errMessage.includes("econnrefused")) {
      isFetchError = true;
    } else {
      return {
        success: false,
        error: "Unable to sign in at this moment. Please try again.",
      };
    }
  }

  // Fallback for mock/local mode
  if (isFetchError) {
    const allEmployees = await getAllEmployees();
    const matched = allEmployees.find(
      (e) =>
        e.email.toLowerCase() === rawIdentifier.toLowerCase() ||
        e.loginId.toLowerCase() === rawIdentifier.toLowerCase() ||
        e.id.toLowerCase() === rawIdentifier.toLowerCase()
    );

    if (matched) {
      const userRole = sanitizeRole(matched.role);
      const sessionUser: AuthSessionUser = {
        id: matched.id,
        email: matched.email,
        role: userRole,
        employeeId: matched.id,
        loginId: matched.loginId,
        name: matched.name,
        emailConfirmed: true,
      };

      try {
        const cookieStore = await cookies();
        cookieStore.set("dayflow-session", JSON.stringify(sessionUser), {
          path: "/",
          httpOnly: true,
          sameSite: "lax",
        });
      } catch {
        // Request context without cookies
      }

      redirectPath = getDefaultDashboardForRole(userRole);
      redirect(redirectPath);
    } else {
      return {
        success: false,
        error: "Incorrect Email/Login ID or password. Please verify your credentials and try again.",
      };
    }
  }

  redirect(redirectPath);
}

export async function signOutAction(): Promise<void> {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // Non-blocking
  }

  try {
    const cookieStore = await cookies();
    cookieStore.delete("dayflow-session");
  } catch {
    // Non-blocking
  }

  redirect("/sign-in");
}

export async function resendVerificationEmailAction(
  email: string
): Promise<{ success: boolean; message: string }> {
  try {
    const supabase = await createClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo: `${appUrl}/api/auth/callback`,
      },
    });

    if (error) {
      return {
        success: false,
        message: error.message || "Failed to resend verification email.",
      };
    }

    return {
      success: true,
      message: `Verification email resent successfully. A fresh link has been sent to ${email}.`,
    };
  } catch (err: unknown) {
    console.error("Resend Verification Email Error:", err);
    return {
      success: false,
      message: "Unable to resend email at this time. Please try again later.",
    };
  }
}
