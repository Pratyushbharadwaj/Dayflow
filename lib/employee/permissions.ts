import { AuthSessionUser } from "@/lib/auth/session";

/**
 * Checks if the caller has permission to view an employee profile.
 * - Admin and HR can view any employee.
 * - Employees can only view their own profile.
 */
export function canAccessEmployeeProfile(
  caller: AuthSessionUser,
  targetEmployeeId: string,
  targetAuthUserId?: string
): boolean {
  if (caller.role === "admin" || caller.role === "hr") {
    return true;
  }
  // An employee can view their own record by employee ID or matching auth user ID
  return (
    caller.employeeId === targetEmployeeId ||
    caller.id === targetEmployeeId ||
    (Boolean(targetAuthUserId) && caller.id === targetAuthUserId)
  );
}

/**
 * Checks if the caller can edit an employee profile.
 * - Admin and HR have full edit rights.
 * - Employees have limited self-edit rights on their own record.
 */
export function canEditEmployeeProfile(
  caller: AuthSessionUser,
  targetEmployeeId: string,
  targetAuthUserId?: string
): { allowed: boolean; mode: "full" | "self_limited" | "none" } {
  if (caller.role === "admin" || caller.role === "hr") {
    return { allowed: true, mode: "full" };
  }

  const isSelf =
    caller.employeeId === targetEmployeeId ||
    caller.id === targetEmployeeId ||
    (Boolean(targetAuthUserId) && caller.id === targetAuthUserId);

  if (isSelf) {
    return { allowed: true, mode: "self_limited" };
  }

  return { allowed: false, mode: "none" };
}

/**
 * Checks if the caller can view salary details.
 * - Admin/HR can view salary for all employees.
 * - Employees can view their own salary (read-only).
 * - Other cross-employee viewing is denied.
 */
export function canViewSalaryStructure(
  caller: AuthSessionUser,
  targetEmployeeId: string,
  targetAuthUserId?: string
): boolean {
  if (caller.role === "admin" || caller.role === "hr") {
    return true;
  }
  return (
    caller.employeeId === targetEmployeeId ||
    caller.id === targetEmployeeId ||
    (Boolean(targetAuthUserId) && caller.id === targetAuthUserId)
  );
}

/**
 * Checks if the caller can edit salary structures.
 * Salary configuration is strictly Admin/HR only per Excalidraw and PRD Section 6.1.
 */
export function canManageSalaryStructure(caller: AuthSessionUser): boolean {
  return caller.role === "admin" || caller.role === "hr";
}
