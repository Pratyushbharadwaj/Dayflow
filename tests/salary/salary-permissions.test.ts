import { describe, it, expect } from "vitest";
import { canViewSalary, canManageSalary } from "@/lib/salary/permissions";
import { AuthSessionUser } from "@/lib/auth/session";

const employeeCaller: AuthSessionUser = {
  id: "auth-emp-001",
  email: "john.doe@company.com",
  role: "employee",
  employeeId: "emp-001",
  name: "John Doe",
  emailConfirmed: true,
};

const otherEmployeeCaller: AuthSessionUser = {
  id: "auth-emp-002",
  email: "jane.smith@company.com",
  role: "employee",
  employeeId: "emp-002",
  name: "Jane Smith",
  emailConfirmed: true,
};

const adminCaller: AuthSessionUser = {
  id: "auth-adm-001",
  email: "sarah.jenkins@company.com",
  role: "admin",
  employeeId: "adm-001",
  name: "Sarah Jenkins",
  emailConfirmed: true,
};

const hrCaller: AuthSessionUser = {
  id: "auth-hr-001",
  email: "michael.chang@company.com",
  role: "hr",
  employeeId: "hr-001",
  name: "Michael Chang",
  emailConfirmed: true,
};

describe("Salary Permissions", () => {
  describe("canViewSalary", () => {
    it("allows employee to view their own salary structure", () => {
      expect(canViewSalary(employeeCaller, "emp-001", "auth-emp-001")).toBe(true);
    });

    it("denies employee from viewing another employee's salary structure", () => {
      expect(canViewSalary(employeeCaller, "emp-002", "auth-emp-002")).toBe(false);
      expect(canViewSalary(otherEmployeeCaller, "emp-001", "auth-emp-001")).toBe(false);
    });

    it("allows admin and HR to view any employee's salary structure", () => {
      expect(canViewSalary(adminCaller, "emp-001", "auth-emp-001")).toBe(true);
      expect(canViewSalary(hrCaller, "emp-001", "auth-emp-001")).toBe(true);
    });
  });

  describe("canManageSalary", () => {
    it("denies employee from editing salary structures", () => {
      expect(canManageSalary(employeeCaller)).toBe(false);
    });

    it("allows admin and HR to edit salary structures", () => {
      expect(canManageSalary(adminCaller)).toBe(true);
      expect(canManageSalary(hrCaller)).toBe(true);
    });
  });
});
