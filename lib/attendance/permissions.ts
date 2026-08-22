import { AuthSessionUser } from "@/lib/auth/session";

/**
 * Checks if the caller has permission to view the target employee's attendance records.
 * - Admin/HR can view attendance for all employees.
 * - Employees can only view their own attendance.
 */
export function canAccessAttendance(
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
 * Checks if the caller can mark check-in or check-out for the target employee.
 * - Employees can only mark check-in/out for themselves.
 * - Admin/HR can mark attendance or override if needed.
 */
export function canMarkAttendance(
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
