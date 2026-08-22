import { describe, it, expect } from "vitest";
import {
  canAccessAttendance,
  canMarkAttendance,
} from "@/lib/attendance/permissions";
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

describe("Attendance Permissions", () => {
  describe("canAccessAttendance", () => {
    it("allows an employee to access their own attendance records", () => {
      expect(canAccessAttendance(employeeCaller, "emp-001", "auth-emp-001")).toBe(true);
    });

    it("prevents an employee from accessing another employee's attendance records", () => {
      expect(canAccessAttendance(employeeCaller, "emp-002", "auth-emp-002")).toBe(false);
      expect(canAccessAttendance(otherEmployeeCaller, "emp-001", "auth-emp-001")).toBe(false);
    });

    it("allows admin to access any employee's attendance records", () => {
      expect(canAccessAttendance(adminCaller, "emp-001", "auth-emp-001")).toBe(true);
      expect(canAccessAttendance(adminCaller, "emp-002", "auth-emp-002")).toBe(true);
    });

    it("allows HR officer to access any employee's attendance records", () => {
      expect(canAccessAttendance(hrCaller, "emp-001", "auth-emp-001")).toBe(true);
    });
  });

  describe("canMarkAttendance", () => {
    it("allows an employee to mark attendance for themselves", () => {
      expect(canMarkAttendance(employeeCaller, "emp-001", "auth-emp-001")).toBe(true);
    });

    it("prevents an employee from marking attendance for another employee", () => {
      expect(canMarkAttendance(employeeCaller, "emp-002", "auth-emp-002")).toBe(false);
    });

    it("allows admin to mark attendance for any employee", () => {
      expect(canMarkAttendance(adminCaller, "emp-001", "auth-emp-001")).toBe(true);
    });
  });
});
