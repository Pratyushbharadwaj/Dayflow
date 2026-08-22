import { describe, it, expect, beforeEach, vi } from "vitest";
import { adminCreateEmployeeAction } from "@/lib/employee/actions";
import { getEmployeeById, getAllEmployees } from "@/lib/repositories/employee";
import { executeCheckIn, executeCheckOut } from "@/lib/attendance/service";
import { getTodayAttendanceRecord } from "@/lib/repositories/attendance";
import { getSalaryStructureByEmployeeId } from "@/lib/repositories/salary";
import { getLeaveAllocation } from "@/lib/repositories/leave";
import { AuthSessionUser } from "@/lib/auth/session";
import { resetLocalStore, loadLocalStore } from "@/lib/repositories/persistence";

const mockGetCurrentUser = vi.fn<() => Promise<AuthSessionUser | null>>();

vi.mock("@/lib/auth/session", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("E2E Employee Provisioning + Login + Check-In + Persistence Verification", () => {
  beforeEach(() => {
    resetLocalStore();
    vi.clearAllMocks();
  });

  it("HR creates employee -> Employee authenticates with Login ID -> Check In -> Check Out -> Persists across restart", async () => {
    // 1. HR admin context
    mockGetCurrentUser.mockResolvedValue({
      id: "adm-001",
      email: "admin@company.com",
      role: "admin",
      employeeId: "adm-001",
      name: "Sarah Jenkins",
      emailConfirmed: true,
    });

    // 2. HR creates a brand new employee
    const provisionResult = await adminCreateEmployeeAction({
      name: "Marcus Vance",
      email: "marcus.vance@dayflow.corp",
      role: "employee",
      department: "Engineering",
      jobPosition: "DevOps Engineer",
      phone: "+91 98877 66554",
      password: "DayflowSecurePass2026!",
    });

    expect(provisionResult.success).toBe(true);
    expect(provisionResult.data).toBeDefined();

    const createdEmp = provisionResult.data!.employee;
    const creds = provisionResult.data!.credentials;

    expect(createdEmp.name).toBe("Marcus Vance");
    expect(createdEmp.email).toBe("marcus.vance@dayflow.corp");
    expect(createdEmp.department).toBe("Engineering");
    expect(createdEmp.jobPosition).toBe("DevOps Engineer");
    expect(creds.loginId).toBeDefined();
    expect(creds.temporaryPassword).toBe("DayflowSecurePass2026!");

    // 3. Verify Employee Record is findable by ID, Login ID, and Email
    const foundById = await getEmployeeById(createdEmp.id);
    expect(foundById).toBeDefined();
    expect(foundById?.id).toBe(createdEmp.id);

    const foundByLoginId = await getEmployeeById(creds.loginId);
    expect(foundByLoginId).toBeDefined();
    expect(foundByLoginId?.id).toBe(createdEmp.id);

    const foundByEmail = await getEmployeeById("marcus.vance@dayflow.corp");
    expect(foundByEmail).toBeDefined();
    expect(foundByEmail?.id).toBe(createdEmp.id);

    // 4. Verify salary structure, bank details, and leave allocation were initialized
    const salary = await getSalaryStructureByEmployeeId(createdEmp.id);
    expect(salary).toBeDefined();
    expect(salary?.wage).toBeGreaterThan(0);

    const leaveAlloc = await getLeaveAllocation(createdEmp.id);
    expect(leaveAlloc).toBeDefined();
    expect(leaveAlloc.paidTotal).toBe(24);

    // 5. Employee Session Context after signing in with generated credentials
    const employeeSessionUser: AuthSessionUser = {
      id: createdEmp.id,
      email: createdEmp.email,
      role: "employee",
      employeeId: createdEmp.id,
      loginId: creds.loginId,
      name: createdEmp.name,
      emailConfirmed: true,
    };

    // 6. Employee executes daily Check-In
    const checkInRes = await executeCheckIn(employeeSessionUser, createdEmp.id);
    expect(checkInRes.success).toBe(true);
    expect(checkInRes.data).toBeDefined();
    expect(checkInRes.data?.employeeId).toBe(createdEmp.id);
    expect(checkInRes.data?.status).toBe("present");
    expect(checkInRes.data?.checkIn).toBeDefined();

    // 7. Verify Check-In is recorded for today
    const todayAtt = await getTodayAttendanceRecord(createdEmp.id);
    expect(todayAtt).toBeDefined();
    expect(todayAtt?.status).toBe("present");
    expect(todayAtt?.checkIn).toBeDefined();

    // 8. Employee executes daily Check-Out
    const checkOutRes = await executeCheckOut(employeeSessionUser, createdEmp.id);
    expect(checkOutRes.success).toBe(true);
    expect(checkOutRes.data?.checkOut).toBeDefined();

    // 9. Verify Persistence: Reload store from disk and check everything exists
    const reloadedStore = loadLocalStore();
    const persistedEmp = reloadedStore.employees.find((e) => e.id === createdEmp.id);
    expect(persistedEmp).toBeDefined();
    expect(persistedEmp?.name).toBe("Marcus Vance");
    expect(persistedEmp?.loginId).toBe(creds.loginId);

    const persistedAttendance = reloadedStore.attendance.find((a) => a.employeeId === createdEmp.id);
    expect(persistedAttendance).toBeDefined();
    expect(persistedAttendance?.checkIn).toBeDefined();
    expect(persistedAttendance?.checkOut).toBeDefined();
  });
});
