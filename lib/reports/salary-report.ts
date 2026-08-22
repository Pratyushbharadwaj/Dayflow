import { AuthSessionUser } from "@/lib/auth/session";
import { getAllSalaryStructures, getSalaryStructureByEmployeeId } from "@/lib/repositories/salary";
import { SalaryReportSummary, EmployeeSalaryOverview } from "@/types";

export interface SalaryReportOptions {
  department?: string;
  employeeId?: string;
}

export interface SalaryReportResult {
  success: boolean;
  data?: SalaryReportSummary;
  error?: string;
}

/**
 * Generates an aggregated salary and compensation report.
 */
export async function generateSalaryReport(
  caller: AuthSessionUser,
  options: SalaryReportOptions = {}
): Promise<SalaryReportResult> {
  const isEmployee = caller.role === "employee";
  const callerEmployeeId = caller.employeeId || caller.id;

  let records: EmployeeSalaryOverview[] = [];

  if (isEmployee) {
    // Normal employee can strictly only access their own salary structure
    const ownSalary = await getSalaryStructureByEmployeeId(callerEmployeeId);
    if (!ownSalary) {
      return { success: false, error: "Salary structure not found for your account." };
    }
    records = [ownSalary];
  } else {
    // Admin/HR can view all employees
    records = await getAllSalaryStructures();

    if (options.department && options.department !== "ALL") {
      records = records.filter((r) => r.employeeDepartment === options.department);
    }

    if (options.employeeId) {
      records = records.filter((r) => r.employeeId === options.employeeId);
    }
  }

  const totalMonthlyWage = records.reduce((sum, r) => sum + r.wage, 0);
  const totalAnnualCtc = Math.round(totalMonthlyWage * 12 * 100) / 100;
  const totalBasicSalary = records.reduce((sum, r) => sum + r.basic, 0);
  const totalHra = records.reduce((sum, r) => sum + r.hra, 0);
  const totalAllowances = records.reduce(
    (sum, r) => sum + r.standardAllowance + r.performanceBonus + r.lta + r.fixedAllowance,
    0
  );
  const totalPfDeductions = records.reduce((sum, r) => sum + r.employeePf, 0);
  const totalPtDeductions = records.reduce((sum, r) => sum + r.professionalTax, 0);
  const totalNetDisbursement = totalMonthlyWage - (totalPfDeductions + totalPtDeductions);

  // Department Breakdown
  const deptMap = new Map<string, { totalWage: number; count: number }>();
  records.forEach((r) => {
    const dept = r.employeeDepartment || "General";
    const current = deptMap.get(dept) || { totalWage: 0, count: 0 };
    deptMap.set(dept, {
      totalWage: current.totalWage + r.wage,
      count: current.count + 1,
    });
  });

  const departmentBreakdown = Array.from(deptMap.entries()).map(([department, val]) => ({
    department,
    employeeCount: val.count,
    totalMonthlyWage: val.totalWage,
    avgWage: Math.round(val.totalWage / val.count),
  }));

  const summary: SalaryReportSummary = {
    totalEmployees: records.length,
    totalMonthlyWage,
    totalAnnualCtc,
    totalBasicSalary,
    totalHra,
    totalAllowances,
    totalPfDeductions,
    totalPtDeductions,
    totalNetDisbursement,
    departmentBreakdown,
    records,
  };

  return { success: true, data: summary };
}

export { exportSalaryReportToCsv } from "@/lib/reports/csv-export";
