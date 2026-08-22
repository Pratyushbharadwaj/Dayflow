import { AuthSessionUser } from "@/lib/auth/session";
import { getAllEmployees } from "@/lib/repositories/employee";
import { getAllAttendanceRecords } from "@/lib/repositories/attendance";
import { getAllSalaryStructures } from "@/lib/repositories/salary";
import { getAllLeaveRequests } from "@/lib/repositories/leave";
import { DepartmentAnalytics } from "@/types";

export interface AnalyticsSummaryResult {
  success: boolean;
  data?: {
    departments: DepartmentAnalytics[];
    presenceOverview: {
      presentCount: number;
      halfDayCount: number;
      leaveCount: number;
      absentCount: number;
    };
    leaveDistribution: {
      paidCount: number;
      sickCount: number;
      unpaidCount: number;
    };
    totalHeadcount: number;
    overallAttendanceRate: number;
  };
  error?: string;
}

export async function generateWorkforceAnalytics(
  caller: AuthSessionUser
): Promise<AnalyticsSummaryResult> {
  // Only Admin/HR can view company-wide analytics
  if (caller.role !== "admin" && caller.role !== "hr") {
    return {
      success: false,
      error: "Forbidden: Administrative access required to view company analytics.",
    };
  }

  const [employees, attendanceRecords, salaryStructures, leaveRequests] = await Promise.all([
    getAllEmployees(),
    getAllAttendanceRecords(),
    getAllSalaryStructures(),
    getAllLeaveRequests(),
  ]);

  // Group by Department
  const deptMap = new Map<
    string,
    {
      count: number;
      presentSum: number;
      totalDaysSum: number;
      monthlyPayroll: number;
      leavesSum: number;
    }
  >();

  employees.forEach((emp) => {
    const dept = emp.department || "General";
    const current = deptMap.get(dept) || {
      count: 0,
      presentSum: 0,
      totalDaysSum: 0,
      monthlyPayroll: 0,
      leavesSum: 0,
    };

    // Calculate attendance for this employee
    const empRecords = attendanceRecords.filter((r) => r.employeeId === emp.id || r.employeeId === emp.loginId);
    const present = empRecords.filter((r) => r.status === "present").length;
    const half = empRecords.filter((r) => r.status === "half-day").length;
    const effectivePresent = present + half * 0.5;

    // Calculate salary
    const salary = salaryStructures.find((s) => s.employeeId === emp.id || s.employeeLoginId === emp.loginId);
    const wage = salary?.wage || 0;

    // Calculate leaves
    const empLeaves = leaveRequests.filter(
      (l) => (l.employeeId === emp.id || l.employeeLoginId === emp.loginId) && l.status === "approved"
    );
    const leaveDays = empLeaves.reduce((sum, l) => sum + (l.daysCount || 1), 0);

    deptMap.set(dept, {
      count: current.count + 1,
      presentSum: current.presentSum + effectivePresent,
      totalDaysSum: current.totalDaysSum + (empRecords.length || 1),
      monthlyPayroll: current.monthlyPayroll + wage,
      leavesSum: current.leavesSum + leaveDays,
    });
  });

  const departments: DepartmentAnalytics[] = Array.from(deptMap.entries()).map(
    ([department, stats]) => {
      const attendanceRate =
        stats.totalDaysSum > 0 ? Math.round((stats.presentSum / stats.totalDaysSum) * 100) : 100;

      return {
        department,
        employeeCount: stats.count,
        attendanceRate,
        totalMonthlyPayroll: stats.monthlyPayroll,
        leaveDaysCount: stats.leavesSum,
      };
    }
  );

  // Presence Overview
  const presentCount = attendanceRecords.filter((r) => r.status === "present").length;
  const halfDayCount = attendanceRecords.filter((r) => r.status === "half-day").length;
  const leaveCount = attendanceRecords.filter((r) => r.status === "leave").length;
  const absentCount = attendanceRecords.filter((r) => r.status === "absent").length;

  // Leave Distribution
  const paidCount = leaveRequests.filter((l) => l.type === "paid" && l.status === "approved").length;
  const sickCount = leaveRequests.filter((l) => l.type === "sick" && l.status === "approved").length;
  const unpaidCount = leaveRequests.filter((l) => l.type === "unpaid" && l.status === "approved").length;

  const totalPresenceDays = attendanceRecords.length || 1;
  const overallAttendanceRate = Math.round(
    ((presentCount + halfDayCount * 0.5) / totalPresenceDays) * 100
  );

  return {
    success: true,
    data: {
      departments,
      presenceOverview: {
        presentCount,
        halfDayCount,
        leaveCount,
        absentCount,
      },
      leaveDistribution: {
        paidCount,
        sickCount,
        unpaidCount,
      },
      totalHeadcount: employees.length,
      overallAttendanceRate,
    },
  };
}
