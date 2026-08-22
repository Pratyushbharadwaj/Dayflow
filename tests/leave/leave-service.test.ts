import { describe, it, expect } from "vitest";
import {
  submitLeaveRequest,
  reviewLeaveRequest,
  fetchEmployeeLeaveOverview,
  fetchAdminLeaveOverview,
} from "@/lib/leave/service";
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

describe("Leave / Time-Off Service", () => {
  let createdRequestId: string;

  it("submits a leave request with pending status", async () => {
    const res = await submitLeaveRequest(employeeCaller, {
      employeeId: "emp-001",
      leaveType: "paid",
      startDate: "2026-09-01",
      endDate: "2026-09-03",
      remarks: "Annual vacation trip",
    });

    expect(res.success).toBe(true);
    expect(res.data?.status).toBe("pending");
    expect(res.data?.daysCount).toBe(3);
    createdRequestId = res.data!.id;
  });

  it("allows employee to view own leave requests and allocation", async () => {
    const res = await fetchEmployeeLeaveOverview(employeeCaller, "emp-001");
    expect(res.success).toBe(true);
    expect(Array.isArray(res.data?.requests)).toBe(true);
    expect(res.data?.allocation.paidTotal).toBe(24);
  });

  it("denies employee from accessing another employee's leave records", async () => {
    const res = await fetchEmployeeLeaveOverview(employeeCaller, "adm-001");
    expect(res.success).toBe(false);
    expect(res.error).toContain("Forbidden");
  });

  it("denies normal employee from reviewing a leave request", async () => {
    const res = await reviewLeaveRequest(employeeCaller, {
      requestId: createdRequestId,
      decision: "approved",
    });
    expect(res.success).toBe(false);
    expect(res.error).toContain("Forbidden");
  });

  it("allows admin to approve a pending leave request", async () => {
    const res = await reviewLeaveRequest(adminCaller, {
      requestId: createdRequestId,
      decision: "approved",
      adminComments: "Approved. Safe travels!",
    });

    expect(res.success).toBe(true);
    expect(res.data?.status).toBe("approved");
    expect(res.data?.reviewerComment).toBe("Approved. Safe travels!");
  });

  it("prevents reviewing an already resolved leave request", async () => {
    const res = await reviewLeaveRequest(adminCaller, {
      requestId: createdRequestId,
      decision: "rejected",
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain("already been approved");
  });

  it("allows admin to view all organization leave requests", async () => {
    const res = await fetchAdminLeaveOverview(adminCaller);
    expect(res.success).toBe(true);
    expect(Array.isArray(res.data)).toBe(true);
    expect(res.data!.length).toBeGreaterThan(0);
  });
});
