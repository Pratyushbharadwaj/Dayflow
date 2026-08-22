import { AttendanceReportSummary, SalaryReportSummary } from "@/types";

/**
 * Converts an AttendanceReportSummary to a CSV string.
 */
export function exportAttendanceReportToCsv(report: AttendanceReportSummary): string {
  const headers = [
    "Employee ID",
    "Employee Name",
    "Department",
    "Total Logged Days",
    "Present Days",
    "Half Days",
    "Leave Days",
    "Absent Days",
    "Attendance Rate (%)",
    "Total Work Hours",
  ];

  const rows = report.items.map((item) => [
    `"${item.employeeLoginId}"`,
    `"${item.employeeName}"`,
    `"${item.department}"`,
    item.totalDays,
    item.presentDays,
    item.halfDays,
    item.leaveDays,
    item.absentDays,
    `${item.attendanceRate}%`,
    item.totalWorkHours,
  ]);

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

/**
 * Converts a SalaryReportSummary to a CSV string.
 */
export function exportSalaryReportToCsv(report: SalaryReportSummary): string {
  const headers = [
    "Employee ID",
    "Employee Name",
    "Department",
    "Job Position",
    "Monthly Wage (Gross)",
    "Basic Salary",
    "HRA",
    "Standard Allowance",
    "Performance Bonus",
    "LTA",
    "Fixed Allowance",
    "Employee PF (12%)",
    "Professional Tax",
    "Net Take-Home",
    "Annual CTC",
    "Effective Date",
  ];

  const rows = report.records.map((r) => {
    const netTakeHome = r.wage - (r.employeePf + r.professionalTax);
    const annualCtc = r.wage * 12;

    return [
      `"${r.employeeLoginId || ""}"`,
      `"${r.employeeName || ""}"`,
      `"${r.employeeDepartment || ""}"`,
      `"${r.employeeJobPosition || ""}"`,
      r.wage,
      r.basic,
      r.hra,
      r.standardAllowance,
      r.performanceBonus,
      r.lta,
      r.fixedAllowance,
      r.employeePf,
      r.professionalTax,
      netTakeHome,
      annualCtc,
      `"${r.effectiveDate}"`,
    ];
  });

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}
