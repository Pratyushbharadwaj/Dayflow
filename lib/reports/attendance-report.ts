import { AuthSessionUser } from "@/lib/auth/session";
import { getAllAttendanceRecords, getEmployeeAttendanceRecords } from "@/lib/repositories/attendance";
import { getAllEmployees, getEmployeeById } from "@/lib/repositories/employee";
import { AttendanceReportSummary, AttendanceReportItem, AttendanceRecord, Employee } from "@/types";

export interface AttendanceReportOptions {
  startDate?: string;
  endDate?: string;
  employeeId?: string;
  department?: string;
}

export interface AttendanceReportResult {
  success: boolean;
  data?: AttendanceReportSummary;
  error?: string;
}

/**
 * Generates an aggregated attendance report across a date range and workforce filters.
 */
export async function generateAttendanceReport(
  caller: AuthSessionUser,
  options: AttendanceReportOptions = {}
): Promise<AttendanceReportResult> {
  const isEmployee = caller.role === "employee";
  const callerEmployeeId = caller.employeeId || caller.id;

  // Security Check: Normal employees can strictly only access their own report
  if (isEmployee) {
    if (options.employeeId && options.employeeId !== callerEmployeeId && options.employeeId !== caller.id) {
      return {
        success: false,
        error: "Forbidden: You are not authorized to view attendance reports for other employees.",
      };
    }
  }

  const effectiveEmployeeId = isEmployee ? callerEmployeeId : options.employeeId;

  // Default to current month if no dates supplied
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const defaultStart = `${year}-${month}-01`;
  const defaultEnd = `${year}-${month}-${new Date(year, now.getMonth() + 1, 0).getDate()}`;

  const startDate = options.startDate || defaultStart;
  const endDate = options.endDate || defaultEnd;

  // Fetch employees
  let employees: Employee[] = [];
  if (effectiveEmployeeId) {
    const emp = await getEmployeeById(effectiveEmployeeId);
    if (emp) employees = [emp];
  } else {
    employees = await getAllEmployees();
    if (options.department && options.department !== "ALL") {
      employees = employees.filter((e) => e.department === options.department);
    }
  }

  // Fetch attendance records
  let allRecords: AttendanceRecord[] = [];
  if (effectiveEmployeeId) {
    allRecords = await getEmployeeAttendanceRecords(effectiveEmployeeId);
  } else {
    allRecords = await getAllAttendanceRecords();
  }

  // Filter by date range
  const filteredRecords = allRecords.filter(
    (rec) => rec.date >= startDate && rec.date <= endDate
  );

  // Group by employee
  const items: AttendanceReportItem[] = employees.map((emp) => {
    const empRecords = filteredRecords.filter(
      (r) => r.employeeId === emp.id || r.employeeId === emp.loginId
    );

    const presentDays = empRecords.filter((r) => r.status === "present").length;
    const halfDays = empRecords.filter((r) => r.status === "half-day").length;
    const leaveDays = empRecords.filter((r) => r.status === "leave").length;
    const absentDays = empRecords.filter((r) => r.status === "absent").length;
    const totalDays = empRecords.length || 1;

    const totalWorkHours = empRecords.reduce((sum, r) => sum + (r.workHours || 0), 0);
    const effectivePresent = presentDays + halfDays * 0.5;
    const attendanceRate = totalDays > 0 ? Math.round((effectivePresent / totalDays) * 100) : 0;

    return {
      employeeId: emp.id,
      employeeName: emp.name,
      employeeLoginId: emp.loginId,
      department: emp.department || "General",
      totalDays: empRecords.length,
      presentDays,
      halfDays,
      leaveDays,
      absentDays,
      attendanceRate,
      totalWorkHours: Math.round(totalWorkHours * 10) / 10,
    };
  });

  const totalPresentDays = items.reduce((sum, i) => sum + i.presentDays, 0);
  const totalLeaveDays = items.reduce((sum, i) => sum + i.leaveDays, 0);
  const totalAbsentDays = items.reduce((sum, i) => sum + i.absentDays, 0);
  const totalWorkHours = items.reduce((sum, i) => sum + i.totalWorkHours, 0);
  const avgAttendanceRate =
    items.length > 0
      ? Math.round(items.reduce((sum, i) => sum + i.attendanceRate, 0) / items.length)
      : 0;

  const summary: AttendanceReportSummary = {
    period: { startDate, endDate },
    totalEmployees: items.length,
    totalWorkingDays: filteredRecords.length,
    avgAttendanceRate,
    totalPresentDays,
    totalLeaveDays,
    totalAbsentDays,
    totalWorkHours: Math.round(totalWorkHours * 10) / 10,
    items,
  };

  return { success: true, data: summary };
}

export { exportAttendanceReportToCsv } from "@/lib/reports/csv-export";
