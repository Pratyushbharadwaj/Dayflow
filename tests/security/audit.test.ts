import { describe, it, expect } from "vitest";
import { AuthSessionUser } from "@/lib/auth/session";
import { canEditEmployeeProfile } from "@/lib/employee/permissions";
import { canAccessAttendance, canMarkAttendance } from "@/lib/attendance/permissions";
import { canAccessLeaveRequests, canSubmitLeaveRequest, canReviewLeaveRequest } from "@/lib/leave/permissions";
import { canViewSalary, canManageSalary } from "@/lib/salary/permissions";
import { generateAttendanceReport } from "@/lib/reports/attendance-report";
import { generateSalaryReport } from "@/lib/reports/salary-report";
import { generateWorkforceAnalytics } from "@/lib/reports/analytics";
import { SalaryStructureUpdateSchema } from "@/lib/validation/salary";
import { LeaveRequestCreateSchema } from "@/lib/validation/leave";
import { EmployeeSelfUpdateSchema } from "@/lib/validation/employee";

const employeeAlice: AuthSessionUser = {
  id: "emp-alice",
  email: "alice@company.com",
  role: "employee",
  employeeId: "emp-alice",
  name: "Alice Smith",
  emailConfirmed: true,
};

const employeeBob: AuthSessionUser = {
  id: "emp-bob",
  email: "bob@company.com",
  role: "employee",
  employeeId: "emp-bob",
  name: "Bob Jones",
  emailConfirmed: true,
};

const adminSarah: AuthSessionUser = {
  id: "adm-sarah",
  email: "sarah@company.com",
  role: "admin",
  employeeId: "adm-sarah",
  name: "Sarah Jenkins",
  emailConfirmed: true,
};

const hrMichael: AuthSessionUser = {
  id: "hr-michael",
  email: "michael@company.com",
  role: "hr",
  employeeId: "hr-michael",
  name: "Michael Chang",
  emailConfirmed: true,
};

describe("Phase 9 Security & Authorization Audit", () => {
  describe("Cross-User Isolation & Role Boundaries", () => {
    it("prevents an employee from viewing or editing another employee's salary", () => {
      // Alice cannot view or manage Bob's salary
      expect(canViewSalary(employeeAlice, "emp-bob")).toBe(false);
      expect(canManageSalary(employeeAlice)).toBe(false);

      // Admin & HR can manage and view
      expect(canViewSalary(adminSarah, "emp-bob")).toBe(true);
      expect(canManageSalary(adminSarah)).toBe(true);
      expect(canViewSalary(hrMichael, "emp-bob")).toBe(true);
      expect(canManageSalary(hrMichael)).toBe(true);
    });

    it("prevents an employee from checking in or out on behalf of another employee", () => {
      expect(canMarkAttendance(employeeAlice, "emp-bob")).toBe(false);

      // Own attendance is allowed
      expect(canMarkAttendance(employeeAlice, "emp-alice")).toBe(true);

      // Admin can manage attendance
      expect(canMarkAttendance(adminSarah, "emp-bob")).toBe(true);
    });

    it("prevents an employee from viewing another employee's attendance records", () => {
      expect(canAccessAttendance(employeeAlice, "emp-bob")).toBe(false);
      expect(canAccessAttendance(employeeAlice, "emp-alice")).toBe(true);
      expect(canAccessAttendance(adminSarah, "emp-bob")).toBe(true);
    });

    it("prevents an employee from reviewing or approving time-off requests", () => {
      expect(canReviewLeaveRequest(employeeAlice)).toBe(false);
      expect(canReviewLeaveRequest(adminSarah)).toBe(true);
      expect(canReviewLeaveRequest(hrMichael)).toBe(true);
    });

    it("prevents an employee from requesting leave for another employee", () => {
      expect(canSubmitLeaveRequest(employeeAlice, "emp-bob")).toBe(false);
      expect(canSubmitLeaveRequest(employeeAlice, "emp-alice")).toBe(true);
      expect(canSubmitLeaveRequest(adminSarah, "emp-bob")).toBe(true);
    });

    it("prevents an employee from viewing another employee's private leave request", () => {
      expect(canAccessLeaveRequests(employeeAlice, "emp-bob")).toBe(false);
      expect(canAccessLeaveRequests(employeeAlice, "emp-alice")).toBe(true);
      expect(canAccessLeaveRequests(adminSarah, "emp-bob")).toBe(true);
    });

    it("prevents an employee from generating organization attendance reports or company analytics", async () => {
      const attReportRes = await generateAttendanceReport(employeeAlice, {
        employeeId: "emp-bob",
      });
      expect(attReportRes.success).toBe(false);
      expect(attReportRes.error).toContain("Forbidden");

      const analyticsRes = await generateWorkforceAnalytics(employeeAlice);
      expect(analyticsRes.success).toBe(false);
      expect(analyticsRes.error).toContain("Forbidden");
    });
  });

  describe("Input Validation & Strict Schema Boundaries", () => {
    it("rejects invalid salary structures where components exceed wage", () => {
      const invalidSalary = {
        employeeId: "emp-alice",
        wage: 50000,
        wageType: "fixed" as const,
        basic: 40000,
        hra: 20000, // 40000 + 20000 = 60000 > 50000!
        standardAllowance: 0,
        performanceBonus: 0,
        lta: 0,
        fixedAllowance: 0,
        professionalTax: 200,
        employeePf: 4800,
        employerPf: 4800,
        effectiveDate: "2026-08-01",
      };

      const result = SalaryStructureUpdateSchema.safeParse(invalidSalary);
      expect(result.success).toBe(false);
    });

    it("rejects leave requests with invalid date sequences or negative days", () => {
      const invalidLeave = {
        employeeId: "emp-alice",
        type: "paid" as const,
        startDate: "2026-08-25",
        endDate: "2026-08-20", // End date before start date!
        daysCount: -2, // Negative days count!
      };

      const result = LeaveRequestCreateSchema.safeParse(invalidLeave);
      expect(result.success).toBe(false);
    });

    it("rejects unauthorized fields in employee self-update schema", () => {
      // Employee trying to change role or salary through self update
      const unauthorizedSelfUpdate = {
        phone: "+91 98765 43210",
        address: "Valid Address",
        role: "admin", // Must not be accepted
        wage: 100000, // Must not be accepted
      };

      const result = EmployeeSelfUpdateSchema.safeParse(unauthorizedSelfUpdate);
      expect(result.success).toBe(true);
      if (result.success) {
        // Whitelist must exclude role and wage
        expect((result.data as Record<string, unknown>).role).toBeUndefined();
        expect((result.data as Record<string, unknown>).wage).toBeUndefined();
      }
    });
  });
});
