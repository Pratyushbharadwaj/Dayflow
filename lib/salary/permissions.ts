import { AuthSessionUser } from "@/lib/auth/session";

/**
 * Checks if caller can view the target employee's salary structure.
 * - Admin/HR can view any employee's salary.
 * - Employee can only view their own salary.
 */
export function canViewSalary(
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
 * Checks if caller can edit/update salary structures.
 * Strictly limited to Admin and HR roles.
 */
export function canManageSalary(caller: AuthSessionUser): boolean {
  return caller.role === "admin" || caller.role === "hr";
}
