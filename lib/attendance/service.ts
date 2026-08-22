import { AuthSessionUser } from "@/lib/auth/session";
import {
  getTodayAttendanceRecord,
  getEmployeeAttendanceRecords,
  getAllAttendanceRecords,
  createAttendanceRecord,
  updateAttendanceRecord,
  getAttendanceSummary,
  AttendanceRecordWithEmployee,
  AttendanceFilter,
  AttendanceSummary,
} from "@/lib/repositories/attendance";
import { canAccessAttendance, canMarkAttendance } from "./permissions";
import { getEmployeeById } from "@/lib/repositories/employee";

export interface AttendanceServiceResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface EmployeeAttendancePayload {
  records: AttendanceRecordWithEmployee[];
  todayRecord: AttendanceRecordWithEmployee | null;
  summary: AttendanceSummary;
}

/**
 * Executes daily check-in for an employee.
 * Strictly prevents duplicate check-ins on the same day.
 */
export async function executeCheckIn(
  caller: AuthSessionUser,
  targetEmployeeId: string,
  customTimestamp?: string
): Promise<AttendanceServiceResult<AttendanceRecordWithEmployee>> {
  const targetEmployee = await getEmployeeById(targetEmployeeId);
  if (!targetEmployee) {
    return { success: false, error: "Employee record not found." };
  }

  if (!canMarkAttendance(caller, targetEmployee.id, targetEmployee.authUserId)) {
    return { success: false, error: "Forbidden: You cannot mark attendance for this employee." };
  }

  const todayStr = new Date().toISOString().split("T")[0];
  const existing = await getTodayAttendanceRecord(targetEmployee.id);

  if (existing && existing.checkIn) {
    return {
      success: false,
      error: `Already checked in for today (${new Date(existing.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}).`,
    };
  }

  const checkInTime = customTimestamp || new Date().toISOString();

  if (existing) {
    // Update existing placeholder (e.g. if absent/leave was defaulted)
    const updated = await updateAttendanceRecord(existing.id, {
      checkIn: checkInTime,
      status: "present",
    });
    return { success: true, data: updated };
  }

  const created = await createAttendanceRecord({
    employeeId: targetEmployee.id,
    employeeName: targetEmployee.name,
    employeeLoginId: targetEmployee.loginId,
    employeeDepartment: targetEmployee.department,
    date: todayStr,
    checkIn: checkInTime,
    workHours: 0,
    breakTime: 0,
    extraHours: 0,
    status: "present",
  });

  return { success: true, data: created };
}

/**
 * Executes daily check-out for an employee.
 * Calculates duration between check-in and check-out.
 */
export async function executeCheckOut(
  caller: AuthSessionUser,
  targetEmployeeId: string,
  customTimestamp?: string
): Promise<AttendanceServiceResult<AttendanceRecordWithEmployee>> {
  const targetEmployee = await getEmployeeById(targetEmployeeId);
  if (!targetEmployee) {
    return { success: false, error: "Employee record not found." };
  }

  if (!canMarkAttendance(caller, targetEmployee.id, targetEmployee.authUserId)) {
    return { success: false, error: "Forbidden: You cannot mark attendance for this employee." };
  }

  const existing = await getTodayAttendanceRecord(targetEmployee.id);

  if (!existing || !existing.checkIn) {
    return {
      success: false,
      error: "Cannot check out without an active check-in for today.",
    };
  }

  if (existing.checkOut) {
    return {
      success: false,
      error: `Already checked out for today (${new Date(existing.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}).`,
    };
  }

  const checkOutTime = customTimestamp || new Date().toISOString();
  const checkInDate = new Date(existing.checkIn).getTime();
  const checkOutDate = new Date(checkOutTime).getTime();

  const diffMs = Math.max(0, checkOutDate - checkInDate);
  const diffHours = Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;

  // Status computation: Half-day if less than 5 hours, otherwise Present
  const computedStatus = diffHours > 0 && diffHours < 5.0 ? "half_day" : "present";

  const updated = await updateAttendanceRecord(existing.id, {
    checkOut: checkOutTime,
    workHours: diffHours,
    status: computedStatus,
  });

  return { success: true, data: updated };
}

/**
 * Fetches attendance records for an employee with role permission verification.
 */
export async function fetchEmployeeAttendance(
  caller: AuthSessionUser,
  targetEmployeeId: string,
  filter?: AttendanceFilter
): Promise<AttendanceServiceResult<EmployeeAttendancePayload>> {
  const targetEmployee = await getEmployeeById(targetEmployeeId);
  if (!targetEmployee) {
    return { success: false, error: "Employee record not found." };
  }

  if (!canAccessAttendance(caller, targetEmployee.id, targetEmployee.authUserId)) {
    return {
      success: false,
      error: "Forbidden: You do not have permission to view another employee's attendance records.",
    };
  }

  const [records, todayRecord, summary] = await Promise.all([
    getEmployeeAttendanceRecords(targetEmployee.id, filter),
    getTodayAttendanceRecord(targetEmployee.id),
    getAttendanceSummary(targetEmployee.id),
  ]);

  return {
    success: true,
    data: {
      records,
      todayRecord,
      summary,
    },
  };
}

/**
 * Fetches company-wide attendance records for Admin/HR.
 */
export async function fetchAdminAttendanceOverview(
  caller: AuthSessionUser,
  filter?: AttendanceFilter
): Promise<AttendanceServiceResult<AttendanceRecordWithEmployee[]>> {
  if (caller.role !== "admin" && caller.role !== "hr") {
    return {
      success: false,
      error: "Forbidden: Administrative access required.",
    };
  }

  const records = await getAllAttendanceRecords(filter);
  return { success: true, data: records };
}
