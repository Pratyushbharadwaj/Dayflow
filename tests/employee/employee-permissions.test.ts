import { describe, it, expect } from "vitest";
import {
  canAccessEmployeeProfile,
  canEditEmployeeProfile,
  canViewSalaryStructure,
  canManageSalaryStructure,
} from "@/lib/employee/permissions";
import { AuthSessionUser } from "@/lib/auth/session";

const employeeAlex: AuthSessionUser = {
  id: "emp-alex-id",
  email: "alex@company.com",
  role: "employee",
  employeeId: "OIEMP20260001",
  name: "Alex Employee",
  emailConfirmed: true,
};

const employeeBob: AuthSessionUser = {
  id: "emp-bob-id",
  email: "bob@company.com",
  role: "employee",
  employeeId: "OIEMP20260002",
  name: "Bob Employee",
  emailConfirmed: true,
};

const adminSarah: AuthSessionUser = {
  id: "admin-sarah-id",
  email: "admin@company.com",
  role: "admin",
  employeeId: "OIADM20260001",
  name: "Sarah Admin",
  emailConfirmed: true,
};

const hrMichael: AuthSessionUser = {
  id: "hr-michael-id",
  email: "michael@company.com",
  role: "hr",
  employeeId: "OIHR20260001",
  name: "Michael HR",
  emailConfirmed: true,
};

describe("Employee Permissions & Boundaries", () => {
  describe("canAccessEmployeeProfile", () => {
    it("allows employee to view their own profile", () => {
      expect(canAccessEmployeeProfile(employeeAlex, "OIEMP20260001")).toBe(true);
      expect(canAccessEmployeeProfile(employeeAlex, "emp-alex-id", "emp-alex-id")).toBe(true);
    });

    it("denies employee from viewing other employee profiles directly", () => {
      expect(canAccessEmployeeProfile(employeeAlex, "OIEMP20260002", "emp-bob-id")).toBe(false);
    });

    it("allows Admin and HR to view any employee profile", () => {
      expect(canAccessEmployeeProfile(adminSarah, "OIEMP20260001")).toBe(true);
      expect(canAccessEmployeeProfile(hrMichael, "OIEMP20260001")).toBe(true);
    });
  });

  describe("canEditEmployeeProfile", () => {
    it("grants full edit permissions to Admin and HR", () => {
      expect(canEditEmployeeProfile(adminSarah, "OIEMP20260001")).toEqual({
        allowed: true,
        mode: "full",
      });
      expect(canEditEmployeeProfile(hrMichael, "OIEMP20260001")).toEqual({
        allowed: true,
        mode: "full",
      });
    });

    it("grants self_limited edit permissions for employee editing own profile", () => {
      expect(canEditEmployeeProfile(employeeAlex, "OIEMP20260001")).toEqual({
        allowed: true,
        mode: "self_limited",
      });
    });

    it("denies employee from editing another employee profile", () => {
      expect(canEditEmployeeProfile(employeeAlex, "OIEMP20260002", "emp-bob-id")).toEqual({
        allowed: false,
        mode: "none",
      });
    });
  });

  describe("canViewSalaryStructure", () => {
    it("allows Admin and HR to view salary structures", () => {
      expect(canViewSalaryStructure(adminSarah, "OIEMP20260001")).toBe(true);
      expect(canViewSalaryStructure(hrMichael, "OIEMP20260001")).toBe(true);
    });

    it("allows employee to view their own salary structure", () => {
      expect(canViewSalaryStructure(employeeAlex, "OIEMP20260001")).toBe(true);
    });

    it("denies employee from viewing another employee's salary structure", () => {
      expect(canViewSalaryStructure(employeeAlex, "OIEMP20260002", "emp-bob-id")).toBe(false);
    });
  });

  describe("canManageSalaryStructure", () => {
    it("allows Admin and HR to manage salary structures", () => {
      expect(canManageSalaryStructure(adminSarah)).toBe(true);
      expect(canManageSalaryStructure(hrMichael)).toBe(true);
    });

    it("denies employee from managing salary structures", () => {
      expect(canManageSalaryStructure(employeeAlex)).toBe(false);
    });
  });
});
