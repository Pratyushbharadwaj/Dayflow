import { AuthSessionUser } from "@/lib/auth/session";

/**
 * Checks if the caller has permission to view the target employee's leave requests.
 */
export function canAccessLeaveRequests(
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
 * Checks if the caller has permission to submit a leave request for the target employee.
 */
export function canSubmitLeaveRequest(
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
 * Checks if the caller has permission to review, approve, or reject a leave request.
 * Strictly limited to Admin and HR roles.
 */
export function canReviewLeaveRequest(caller: AuthSessionUser): boolean {
  return caller.role === "admin" || caller.role === "hr";
}
