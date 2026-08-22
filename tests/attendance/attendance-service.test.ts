import { describe, it, expect } from "vitest";
import {
  executeCheckIn,
  executeCheckOut,
  fetchEmployeeAttendance,
  fetchAdminAttendanceOverview,
} from "@/lib/attendance/service";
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

describe("Attendance Service", () => {
  it("executes check-in successfully for employee", async () => {
    const res = await executeCheckIn(employeeCaller, "emp-001", "2026-08-22T09:00:00Z");
    expect(res.success).toBe(true);
    expect(res.data?.status).toBe("present");
    expect(res.data?.checkIn).toBe("2026-08-22T09:00:00Z");
  });

  it("prevents duplicate check-in on the same day", async () => {
    // Second check-in on the same day should fail cleanly
    const res2 = await executeCheckIn(employeeCaller, "emp-001", "2026-08-22T09:30:00Z");
    expect(res2.success).toBe(false);
    expect(res2.error).toContain("Already checked in");
  });

  it("executes check-out and calculates work hours", async () => {
    const res = await executeCheckOut(employeeCaller, "emp-001", "2026-08-22T17:30:00Z");
    expect(res.success).toBe(true);
    expect(res.data?.checkOut).toBe("2026-08-22T17:30:00Z");
    expect(res.data?.workHours).toBe(8.5);
    expect(res.data?.status).toBe("present");
  });

  it("prevents duplicate check-out on the same day", async () => {
    const res = await executeCheckOut(employeeCaller, "emp-001", "2026-08-22T18:00:00Z");
    expect(res.success).toBe(false);
    expect(res.error).toContain("Already checked out");
  });

  it("denies unauthorized employee from accessing another employee's records", async () => {
    const res = await fetchEmployeeAttendance(employeeCaller, "adm-001");
    expect(res.success).toBe(false);
    expect(res.error).toContain("Forbidden");
  });

  it("allows admin to fetch all attendance records", async () => {
    const res = await fetchAdminAttendanceOverview(adminCaller);
    expect(res.success).toBe(true);
    expect(Array.isArray(res.data)).toBe(true);
    expect(res.data!.length).toBeGreaterThan(0);
  });
});
