"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { isUUID } from "@/lib/utils";
import {
  EmployeeSelfUpdateSchema,
  AdminEmployeeUpdateSchema,
  AdminEmployeeCreateSchema,
  EmployeeSelfUpdateInput,
  AdminEmployeeUpdateInput,
  AdminEmployeeCreateInput,
} from "@/lib/validation/employee";
import {
  getEmployeeById,
  updateEmployeeSelfProfile,
  updateEmployeeAdminProfile,
  createEmployeeRecord,
} from "@/lib/repositories/employee";
import { createAdminClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { canEditEmployeeProfile } from "./permissions";
import { Employee } from "@/types";

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

export interface ProvisionedEmployeeResult {
  employee: Employee;
  credentials: {
    loginId: string;
    email: string;
    temporaryPassword: string;
  };
}

/**
 * Server action for HR/Admin provisioning a new employee.
 * Creates auth account and links master employee record in Supabase.
 */
export async function adminCreateEmployeeAction(
  rawData: AdminEmployeeCreateInput
): Promise<ActionResult<ProvisionedEmployeeResult>> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Unauthorized: Session expired or invalid." };
    }

    if (user.role !== "admin" && user.role !== "hr") {
      return { success: false, error: "Forbidden: Administrative privileges required." };
    }

    const parseResult = AdminEmployeeCreateSchema.safeParse(rawData);
    if (!parseResult.success) {
      return {
        success: false,
        error: "Validation failed. Please check the entered fields.",
        fieldErrors: parseResult.error.flatten().fieldErrors,
      };
    }

    const input = parseResult.data;
    const temporaryPassword =
      input.password && input.password.length >= 8
        ? input.password
        : `Dayflow@${Math.floor(1000 + Math.random() * 9000)}!`;

    const companyPrefix = process.env.NEXT_PUBLIC_COMPANY_PREFIX || "OI";
    const timestampId = Date.now().toString().slice(-4);
    const loginId = `${companyPrefix}EMP${new Date().getFullYear()}${timestampId}`;

    let authUserId: string | undefined = undefined;

    // 1. If real Supabase Service Role is configured, provision Auth user
    if (isServiceRoleConfigured()) {
      const adminClient = await createAdminClient();
      const { data: authUser, error: authError } = await adminClient.auth.admin.createUser({
        email: input.email,
        password: temporaryPassword,
        email_confirm: true,
        user_metadata: {
          employee_id: loginId,
          name: input.name,
          role: input.role,
        },
      });

      if (authError) {
        return {
          success: false,
          error: `Failed to create Supabase Auth account: ${authError.message}`,
        };
      }

      if (authUser?.user) {
        authUserId = authUser.user.id;
      }
    } else {
      // Local development mock user id
      authUserId = `user-${crypto.randomUUID()}`;
    }

    // 2. Create the master employee record in Supabase database / persistent store
    try {
      const createdEmployee = await createEmployeeRecord({
        authUserId,
        loginId,
        name: input.name,
        email: input.email,
        phone: input.phone || undefined,
        department: input.department,
        jobPosition: input.jobPosition,
        role: input.role,
        company: input.company || "Dayflow Technologies Ltd.",
        location: input.location || "Bangalore, India",
      });

      revalidatePath("/dashboard/admin/employees");
      revalidatePath("/dashboard/admin");

      return {
        success: true,
        data: {
          employee: createdEmployee,
          credentials: {
            loginId: createdEmployee.loginId,
            email: createdEmployee.email,
            temporaryPassword,
          },
        },
      };
    } catch (dbErr: unknown) {
      // Roll back Auth user if database insert fails
      if (isServiceRoleConfigured() && authUserId && isUUID(authUserId)) {
        try {
          const adminClient = await createAdminClient();
          await adminClient.auth.admin.deleteUser(authUserId);
        } catch {
          // Ignore rollback failure
        }
      }
      const message = dbErr instanceof Error ? dbErr.message : "Database error while creating employee.";
      return {
        success: false,
        error: `Database insertion failed: ${message}`,
      };
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to provision employee.";
    return { success: false, error: message };
  }
}

/**
 * Server action for an employee updating their own limited profile fields.
 * Strictly verifies authentication and field whitelist.
 */
export async function updateSelfProfileAction(
  targetEmployeeId: string,
  rawData: EmployeeSelfUpdateInput
): Promise<ActionResult<Employee>> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Unauthorized: Session expired or invalid." };
    }

    const targetEmployee = await getEmployeeById(targetEmployeeId);
    if (!targetEmployee) {
      return { success: false, error: "Employee profile not found." };
    }

    const { allowed, mode } = canEditEmployeeProfile(user, targetEmployee.id, targetEmployee.authUserId);
    if (!allowed || mode === "none") {
      return { success: false, error: "Forbidden: You are not authorized to edit this profile." };
    }

    // Validate using the restricted self-update schema
    const parseResult = EmployeeSelfUpdateSchema.safeParse(rawData);
    if (!parseResult.success) {
      return {
        success: false,
        error: "Validation failed. Please check the entered fields.",
        fieldErrors: parseResult.error.flatten().fieldErrors,
      };
    }

    const updated = await updateEmployeeSelfProfile(targetEmployee.id, parseResult.data);

    revalidatePath("/dashboard/employee/profile");
    revalidatePath("/dashboard/employee");
    revalidatePath(`/dashboard/admin/employees/${targetEmployee.id}`);

    return { success: true, data: updated };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update profile.";
    return { success: false, error: message };
  }
}

/**
 * Server action for Admin/HR updating full employee profile fields and bank details.
 */
export async function adminUpdateEmployeeAction(
  targetEmployeeId: string,
  rawData: AdminEmployeeUpdateInput
): Promise<ActionResult<Employee>> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Unauthorized: Session expired or invalid." };
    }

    if (user.role !== "admin" && user.role !== "hr") {
      return { success: false, error: "Forbidden: Administrative privileges required." };
    }

    const targetEmployee = await getEmployeeById(targetEmployeeId);
    if (!targetEmployee) {
      return { success: false, error: "Employee profile not found." };
    }

    // Validate using full admin update schema
    const parseResult = AdminEmployeeUpdateSchema.safeParse(rawData);
    if (!parseResult.success) {
      return {
        success: false,
        error: "Validation failed. Please check the entered fields.",
        fieldErrors: parseResult.error.flatten().fieldErrors,
      };
    }

    const updated = await updateEmployeeAdminProfile(targetEmployee.id, parseResult.data);

    revalidatePath("/dashboard/admin/employees");
    revalidatePath(`/dashboard/admin/employees/${targetEmployee.id}`);
    revalidatePath("/dashboard/employee/profile");

    return { success: true, data: updated };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update employee record.";
    return { success: false, error: message };
  }
}
