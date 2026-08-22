import { AuthSessionUser } from "@/lib/auth/session";
import {
  getEmployeeLeaveRequests,
  getAllLeaveRequests,
  getLeaveRequestById,
  createLeaveRequest,
  updateLeaveRequestStatus,
  getLeaveAllocation,
  LeaveFilter,
} from "@/lib/repositories/leave";
import { calculateDaysCount } from "@/lib/utils";
import { canAccessLeaveRequests, canSubmitLeaveRequest, canReviewLeaveRequest } from "./permissions";
import { getEmployeeById } from "@/lib/repositories/employee";
import { LeaveRequestCreateInput, LeaveReviewInput } from "@/lib/validation/leave";
import { TimeOffRequest, LeaveAllocation } from "@/types";
import { createAttendanceRecord, getAttendanceRecordByDate } from "@/lib/repositories/attendance";

export interface LeaveServiceResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface EmployeeLeavePayload {
  requests: TimeOffRequest[];
  allocation: LeaveAllocation;
}

/**
 * Submits a new time-off / leave request.
 */
export async function submitLeaveRequest(
  caller: AuthSessionUser,
  input: LeaveRequestCreateInput
): Promise<LeaveServiceResult<TimeOffRequest>> {
  const targetEmployeeId = input.employeeId || caller.employeeId || caller.id;
  const targetEmployee = await getEmployeeById(targetEmployeeId);

  if (!targetEmployee) {
    return { success: false, error: "Employee profile not found." };
  }

  if (!canSubmitLeaveRequest(caller, targetEmployee.id, targetEmployee.authUserId)) {
    return {
      success: false,
      error: "Forbidden: You cannot submit a leave request for another employee.",
    };
  }

  const daysCount = calculateDaysCount(input.startDate, input.endDate);

  const created = await createLeaveRequest({
    employeeId: targetEmployee.id,
    employeeName: targetEmployee.name,
    employeeLoginId: targetEmployee.loginId,
    employeeDepartment: targetEmployee.department,
    type: input.leaveType,
    startDate: input.startDate,
    endDate: input.endDate,
    daysCount,
    remarks: input.remarks || undefined,
    attachmentUrl: input.attachmentUrl || undefined,
    status: "pending",
  });

  return { success: true, data: created };
}

/**
 * Reviews a leave request (Approve / Reject) with admin feedback.
 * Synchronizes approved leaves directly with attendance records.
 */
export async function reviewLeaveRequest(
  caller: AuthSessionUser,
  input: LeaveReviewInput
): Promise<LeaveServiceResult<TimeOffRequest>> {
  if (!canReviewLeaveRequest(caller)) {
    return {
      success: false,
      error: "Forbidden: Administrative access required to review leave requests.",
    };
  }

  const existing = await getLeaveRequestById(input.requestId);
  if (!existing) {
    return { success: false, error: "Leave request not found." };
  }

  if (existing.status !== "pending") {
    return {
      success: false,
      error: `Leave request has already been ${existing.status}.`,
    };
  }

  const updated = await updateLeaveRequestStatus(
    existing.id,
    input.decision,
    caller.employeeId || caller.id,
    caller.name || "Admin",
    input.adminComments || undefined
  );

  // If approved, immediately reflect in employee's attendance records as status: "leave"
  if (input.decision === "approved") {
    try {
      const start = new Date(existing.startDate + "T00:00:00");
      const end = new Date(existing.endDate + "T00:00:00");

      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split("T")[0];
        const existingAtt = await getAttendanceRecordByDate(existing.employeeId, dateStr);

        if (!existingAtt) {
          await createAttendanceRecord({
            employeeId: existing.employeeId,
            employeeName: existing.employeeName,
            employeeLoginId: existing.employeeLoginId,
            employeeDepartment: existing.employeeDepartment,
            date: dateStr,
            workHours: 0,
            breakTime: 0,
            extraHours: 0,
            status: "leave",
          });
        }
      }
    } catch {
      // Non-blocking sync
    }
  }

  return { success: true, data: updated };
}

/**
 * Fetches time-off overview for an employee (Allocations + Requests).
 */
export async function fetchEmployeeLeaveOverview(
  caller: AuthSessionUser,
  targetEmployeeId: string,
  filter?: LeaveFilter
): Promise<LeaveServiceResult<EmployeeLeavePayload>> {
  const targetEmployee = await getEmployeeById(targetEmployeeId);
  if (!targetEmployee) {
    return { success: false, error: "Employee profile not found." };
  }

  if (!canAccessLeaveRequests(caller, targetEmployee.id, targetEmployee.authUserId)) {
    return {
      success: false,
      error: "Forbidden: You cannot view another employee's leave records.",
    };
  }

  const [requests, allocation] = await Promise.all([
    getEmployeeLeaveRequests(targetEmployee.id, filter),
    getLeaveAllocation(targetEmployee.id),
  ]);

  return {
    success: true,
    data: {
      requests,
      allocation,
    },
  };
}

/**
 * Fetches all organization leave requests for Admin/HR review.
 */
export async function fetchAdminLeaveOverview(
  caller: AuthSessionUser,
  filter?: LeaveFilter
): Promise<LeaveServiceResult<TimeOffRequest[]>> {
  if (caller.role !== "admin" && caller.role !== "hr") {
    return {
      success: false,
      error: "Forbidden: Administrative access required.",
    };
  }

  const requests = await getAllLeaveRequests(filter);
  return { success: true, data: requests };
}
