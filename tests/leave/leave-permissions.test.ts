import { describe, it, expect } from "vitest";
import {
  canAccessLeaveRequests,
  canSubmitLeaveRequest,
  canReviewLeaveRequest,
} from "@/lib/leave/permissions";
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

describe("Leave Permissions", () => {
  describe("canAccessLeaveRequests", () => {
    it("allows employee to view their own leave requests", () => {
      expect(canAccessLeaveRequests(employeeCaller, "emp-001", "auth-emp-001")).toBe(true);
    });

    it("denies employee from viewing another employee's leave requests", () => {
      expect(canAccessLeaveRequests(employeeCaller, "emp-002", "auth-emp-002")).toBe(false);
      expect(canAccessLeaveRequests(otherEmployeeCaller, "emp-001", "auth-emp-001")).toBe(false);
    });

    it("allows admin and HR to view all leave requests", () => {
      expect(canAccessLeaveRequests(adminCaller, "emp-001", "auth-emp-001")).toBe(true);
      expect(canAccessLeaveRequests(hrCaller, "emp-001", "auth-emp-001")).toBe(true);
    });
  });

  describe("canSubmitLeaveRequest", () => {
    it("allows employee to submit for self", () => {
      expect(canSubmitLeaveRequest(employeeCaller, "emp-001", "auth-emp-001")).toBe(true);
    });

    it("denies employee from submitting for another employee", () => {
      expect(canSubmitLeaveRequest(employeeCaller, "emp-002", "auth-emp-002")).toBe(false);
    });

    it("allows admin to submit for employee", () => {
      expect(canSubmitLeaveRequest(adminCaller, "emp-001", "auth-emp-001")).toBe(true);
    });
  });

  describe("canReviewLeaveRequest", () => {
    it("denies employee from reviewing leave requests", () => {
      expect(canReviewLeaveRequest(employeeCaller)).toBe(false);
    });

    it("allows admin and HR to review leave requests", () => {
      expect(canReviewLeaveRequest(adminCaller)).toBe(true);
      expect(canReviewLeaveRequest(hrCaller)).toBe(true);
    });
  });
});
