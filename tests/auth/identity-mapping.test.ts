import { describe, it, expect } from "vitest";
import { createEmployeeRecord, getEmployeeById, getEmployeeByAuthUserId, getFullEmployeeProfile } from "@/lib/repositories/employee";
import { executeCheckIn, executeCheckOut } from "@/lib/attendance/service";
import { getTodayAttendanceRecord } from "@/lib/repositories/attendance";
import { submitLeaveRequest, fetchEmployeeLeaveOverview } from "@/lib/leave/service";
import { fetchEmployeeSalaryOverview } from "@/lib/salary/service";
import { AuthSessionUser } from "@/lib/auth/session";
import { isUUID } from "@/lib/utils";

describe("Shared Employee Identity Mapping & Database Resolution Layer", () => {
  const testAuthUserId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";
  const testLoginId = "OITEST20260099";
  const testEmail = "test.fresh.employee@company.com";

  let createdEmployeeId: string;

  it("creates employee record with valid UUID and links auth_user_id", async () => {
    const employee = await createEmployeeRecord({
      loginId: testLoginId,
      authUserId: testAuthUserId,
      role: "employee",
      name: "Fresh Test Employee",
      email: testEmail,
    });

    expect(employee).toBeDefined();
    expect(isUUID(employee.id)).toBe(true);
    expect(employee.authUserId).toBe(testAuthUserId);
    expect(employee.loginId).toBe(testLoginId);
    expect(employee.email).toBe(testEmail);

    createdEmployeeId = employee.id;
  });

  it("resolves employee by UUID, auth_user_id, login_id, and email without PostgreSQL type errors", async () => {
    // Lookup by DB UUID
    const byId = await getEmployeeById(createdEmployeeId);
    expect(byId).not.toBeNull();
    expect(byId?.id).toBe(createdEmployeeId);

    // Lookup by Auth User UUID
    const byAuth = await getEmployeeByAuthUserId(testAuthUserId);
    expect(byAuth).not.toBeNull();
    expect(byAuth?.id).toBe(createdEmployeeId);

    // Lookup by alphanumeric Login ID (e.g. OITEST20260099)
    const byLoginId = await getEmployeeById(testLoginId);
    expect(byLoginId).not.toBeNull();
    expect(byLoginId?.id).toBe(createdEmployeeId);

    // Lookup by email
    const byEmail = await getEmployeeById(testEmail);
    expect(byEmail).not.toBeNull();
    expect(byEmail?.id).toBe(createdEmployeeId);
  });

  it("loads full employee profile across personal, bank, and salary relations using canonical UUID", async () => {
    const profile = await getFullEmployeeProfile(createdEmployeeId);
    expect(profile).not.toBeNull();
    expect(profile?.employee.id).toBe(createdEmployeeId);
    expect(profile?.employee.loginId).toBe(testLoginId);
  });

  it("executes attendance check-in and check-out with shared employee ID", async () => {
    const sessionUser: AuthSessionUser = {
      id: createdEmployeeId,
      email: testEmail,
      role: "employee",
      employeeId: createdEmployeeId,
      loginId: testLoginId,
      name: "Fresh Test Employee",
      emailConfirmed: true,
    };

    // Check In
    const checkInRes = await executeCheckIn(sessionUser, createdEmployeeId);
    expect(checkInRes.success).toBe(true);
    expect(checkInRes.data?.employeeId).toBe(createdEmployeeId);

    // Verify today's attendance record
    const today = await getTodayAttendanceRecord(createdEmployeeId);
    expect(today).not.toBeNull();
    expect(today?.checkIn).toBeDefined();

    // Check Out
    const checkOutRes = await executeCheckOut(sessionUser, createdEmployeeId);
    expect(checkOutRes.success).toBe(true);
    expect(checkOutRes.data?.checkOut).toBeDefined();
  });

  it("submits and fetches leave overview with shared employee ID", async () => {
    const sessionUser: AuthSessionUser = {
      id: createdEmployeeId,
      email: testEmail,
      role: "employee",
      employeeId: createdEmployeeId,
      loginId: testLoginId,
      name: "Fresh Test Employee",
      emailConfirmed: true,
    };

    const leaveRes = await submitLeaveRequest(sessionUser, {
      employeeId: createdEmployeeId,
      leaveType: "paid",
      startDate: "2026-09-01",
      endDate: "2026-09-02",
      remarks: "Annual leave request",
    });

    expect(leaveRes.success).toBe(true);
    expect(leaveRes.data?.employeeId).toBe(createdEmployeeId);
    expect(leaveRes.data?.status).toBe("pending");

    const overviewRes = await fetchEmployeeLeaveOverview(sessionUser, createdEmployeeId);
    expect(overviewRes.success).toBe(true);
    expect(overviewRes.data?.allocation.paidTotal).toBe(24);
    expect(overviewRes.data?.requests.length).toBeGreaterThan(0);
  });

  it("fetches salary overview with shared employee ID", async () => {
    const sessionUser: AuthSessionUser = {
      id: createdEmployeeId,
      email: testEmail,
      role: "employee",
      employeeId: createdEmployeeId,
      loginId: testLoginId,
      name: "Fresh Test Employee",
      emailConfirmed: true,
    };

    const salaryRes = await fetchEmployeeSalaryOverview(sessionUser, createdEmployeeId);
    expect(salaryRes.success).toBe(true);
    expect(salaryRes.data?.structure.employeeId).toBe(createdEmployeeId);
    expect(salaryRes.data?.breakup.wage).toBe(50000);
  });
});
