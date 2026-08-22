import { describe, it, expect, beforeEach } from "vitest";
import {
  fetchEmployeeSalaryOverview,
  fetchAdminPayrollOverview,
  updateSalaryStructure,
} from "@/lib/salary/service";
import { calculateDefaultSalaryBreakup } from "@/lib/repositories/salary";
import { AuthSessionUser } from "@/lib/auth/session";
import { resetLocalStore } from "@/lib/repositories/persistence";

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

describe("Salary Service", () => {
  beforeEach(() => {
    resetLocalStore();
  });

  describe("calculateDefaultSalaryBreakup", () => {
    it("computes exact breakdown according to PRD Section 11.4 reference rules", () => {
      const calc = calculateDefaultSalaryBreakup(50000);

      expect(calc.wage).toBe(50000);
      expect(calc.basic).toBe(25000); // 50% of 50,000
      expect(calc.hra).toBe(12500); // 50% of 25,000
      expect(calc.standardAllowance).toBe(4167); // ₹4,167
      expect(calc.performanceBonus).toBe(2082.5); // 8.33% of 25,000
      expect(calc.lta).toBe(2082.5); // 8.33% of 25,000
      expect(calc.professionalTax).toBe(200); // ₹200
      expect(calc.employeePf).toBe(3000); // 12% of 25,000
      expect(calc.employerPf).toBe(3000); // 12% of 25,000
      expect(calc.annualCtc).toBe(600000); // 50,000 * 12
      expect(calc.totalEarnings).toBeLessThanOrEqual(50000);
    });
  });

  describe("fetchEmployeeSalaryOverview", () => {
    it("allows employee to view their own salary overview and breakup", async () => {
      const res = await fetchEmployeeSalaryOverview(employeeCaller, "emp-001");
      expect(res.success).toBe(true);
      expect(res.data?.structure.wage).toBe(50000);
      expect(res.data?.breakup.basic).toBe(25000);
      expect(res.data?.breakup.netTakeHome).toBeGreaterThan(0);
    });

    it("denies employee from accessing another employee's salary overview", async () => {
      const res = await fetchEmployeeSalaryOverview(employeeCaller, "adm-001");
      expect(res.success).toBe(false);
      expect(res.error).toContain("Forbidden");
    });
  });

  describe("fetchAdminPayrollOverview", () => {
    it("allows admin to view company payroll totals and employee records", async () => {
      const res = await fetchAdminPayrollOverview(adminCaller);
      expect(res.success).toBe(true);
      expect(res.data?.records.length).toBeGreaterThanOrEqual(1);
      expect(res.data?.totalMonthlyPayroll).toBeGreaterThan(0);
      expect(res.data?.totalAnnualPayroll).toBeGreaterThan(0);
    });

    it("denies regular employee from accessing company payroll overview", async () => {
      const res = await fetchAdminPayrollOverview(employeeCaller);
      expect(res.success).toBe(false);
      expect(res.error).toContain("Forbidden");
    });
  });

  describe("updateSalaryStructure", () => {
    it("allows admin to configure and persist employee salary structure", async () => {
      const res = await updateSalaryStructure(adminCaller, {
        employeeId: "emp-001",
        wage: 75000,
        wageType: "fixed",
        basic: 37500,
        hra: 18750,
        standardAllowance: 4167,
        performanceBonus: 3123.75,
        lta: 3123.75,
        fixedAllowance: 8335.5,
        professionalTax: 200,
        employeePf: 4500,
        employerPf: 4500,
        effectiveDate: "2026-09-01",
      });

      expect(res.success).toBe(true);
      expect(res.data?.wage).toBe(75000);
      expect(res.data?.basic).toBe(37500);

      // Verify persistence
      const verifyRes = await fetchEmployeeSalaryOverview(employeeCaller, "emp-001");
      expect(verifyRes.data?.structure.wage).toBe(75000);
    });

    it("denies regular employee from updating salary structure", async () => {
      const res = await updateSalaryStructure(employeeCaller, {
        employeeId: "emp-001",
        wage: 999999,
        wageType: "fixed",
        basic: 500000,
        hra: 250000,
        standardAllowance: 4167,
        performanceBonus: 0,
        lta: 0,
        fixedAllowance: 0,
        professionalTax: 200,
        employeePf: 60000,
        employerPf: 60000,
        effectiveDate: "2026-09-01",
      });

      expect(res.success).toBe(false);
      expect(res.error).toContain("Forbidden");
    });
  });
});
