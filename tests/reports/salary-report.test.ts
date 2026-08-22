import { describe, it, expect } from "vitest";
import { generateSalaryReport, exportSalaryReportToCsv } from "@/lib/reports/salary-report";
import { AuthSessionUser } from "@/lib/auth/session";

const employeeCaller: AuthSessionUser = {
  id: "emp-001",
  email: "john.doe@company.com",
  role: "employee",
  employeeId: "emp-001",
  name: "John Doe",
  emailConfirmed: true,
};

const adminCaller: AuthSessionUser = {
  id: "adm-001",
  email: "sarah.jenkins@company.com",
  role: "admin",
  employeeId: "adm-001",
  name: "Sarah Jenkins",
  emailConfirmed: true,
};

describe("Salary / Payroll Reports", () => {
  it("generates personal compensation report for employee", async () => {
    const res = await generateSalaryReport(employeeCaller);
    expect(res.success).toBe(true);
    expect(res.data?.records.length).toBe(1);
    expect(res.data?.totalMonthlyWage).toBeGreaterThan(0);
  });

  it("generates organization-wide salary report with department breakdowns for admin", async () => {
    const res = await generateSalaryReport(adminCaller);
    expect(res.success).toBe(true);
    expect(res.data?.records.length).toBeGreaterThan(0);
    expect(res.data?.departmentBreakdown.length).toBeGreaterThan(0);
    expect(res.data?.totalMonthlyWage).toBeGreaterThan(0);
    expect(res.data?.totalAnnualCtc).toBeGreaterThan(0);
  });

  it("exports salary report correctly to CSV format", async () => {
    const res = await generateSalaryReport(adminCaller);
    expect(res.success).toBe(true);

    const csv = exportSalaryReportToCsv(res.data!);
    expect(csv).toContain("Employee ID");
    expect(csv).toContain("Monthly Wage (Gross)");
    expect(csv).toContain("Employee PF (12%)");
    expect(csv).toContain("Net Take-Home");
  });
});
