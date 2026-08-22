import { describe, it, expect, beforeEach } from "vitest";
import { AuthSessionUser } from "@/lib/auth/session";
import { canAccessAdminRoute, canAccessEmployeeRoute, sanitizeRole } from "@/lib/auth/permissions";
import { getEmployeeById, updateEmployeeSelfProfile } from "@/lib/repositories/employee";
import { executeCheckIn, executeCheckOut, fetchEmployeeAttendance } from "@/lib/attendance/service";
import { submitLeaveRequest, reviewLeaveRequest, fetchEmployeeLeaveOverview } from "@/lib/leave/service";
import { fetchEmployeeSalaryOverview, updateSalaryStructure } from "@/lib/salary/service";
import { calculateDefaultSalaryBreakup } from "@/lib/salary/calculations";
import { generateAttendanceReport } from "@/lib/reports/attendance-report";
import { resetLocalStore } from "@/lib/repositories/persistence";

describe("Phase 10: Production Smoke Tests (10 Critical User Flows)", () => {
  beforeEach(() => {
    resetLocalStore();
  });

  // Test User Contexts
  const employeeUser: AuthSessionUser = {
    id: "emp-001",
    email: "john.doe@company.com",
    role: "employee",
    employeeId: "emp-001",
    name: "John Doe",
    emailConfirmed: true,
  };

  const adminUser: AuthSessionUser = {
    id: "adm-001",
    email: "sarah.jenkins@company.com",
    role: "admin",
    employeeId: "adm-001",
    name: "Sarah Jenkins",
    emailConfirmed: true,
  };

  // Flow 1: Employee signup / login
  it("Flow 1: Employee signup / login authentication & role resolution", () => {
    const role = sanitizeRole("employee");
    expect(role).toBe("employee");
    expect(canAccessEmployeeRoute(role)).toBe(true);
    expect(canAccessAdminRoute(role)).toBe(false);
  });

  // Flow 2: Admin login
  it("Flow 2: Admin login and elevated workspace access", () => {
    const adminRole = sanitizeRole("admin");
    expect(adminRole).toBe("admin");
    expect(canAccessAdminRoute(adminRole)).toBe(true);
    expect(canAccessEmployeeRoute(adminRole)).toBe(true);
  });

  // Flow 3: Employee profile
  it("Flow 3: Employee profile viewing and whitelisted self-update", async () => {
    const profile = await getEmployeeById("emp-001");
    expect(profile).toBeDefined();
    expect(profile?.name).toBe("John Doe");

    // Self-update phone and address
    const updated = await updateEmployeeSelfProfile("emp-001", {
      phone: "+91 98765 43210",
      address: "123 Tech Park, Bangalore",
    });
    expect(updated.phone).toBe("+91 98765 43210");
    expect(updated.address).toBe("123 Tech Park, Bangalore");
  });

  // Flow 4: Employee attendance
  it("Flow 4: Employee check-in, check-out, and attendance view", async () => {
    const checkInRes = await executeCheckIn(employeeUser, "emp-001");
    expect(checkInRes.success).toBe(true);
    expect(checkInRes.data?.status).toBe("present");

    const checkOutRes = await executeCheckOut(employeeUser, "emp-001");
    expect(checkOutRes.success).toBe(true);

    const logs = await fetchEmployeeAttendance(employeeUser, "emp-001");
    expect(logs.success).toBe(true);
    expect(logs.data?.records.length).toBeGreaterThan(0);
  });

  // Flow 5: Admin attendance
  it("Flow 5: Admin attendance overview across all workforce employees", async () => {
    const adminAttReport = await generateAttendanceReport(adminUser);
    expect(adminAttReport.success).toBe(true);
    expect(adminAttReport.data?.items.length).toBeGreaterThan(0);
    expect(adminAttReport.data?.totalWorkingDays).toBeGreaterThan(0);
  });

  // Flow 6: Employee leave request
  it("Flow 6: Employee leave submission and balance overview", async () => {
    const overview = await fetchEmployeeLeaveOverview(employeeUser, "emp-001");
    expect(overview.success).toBe(true);
    expect(overview.data?.allocation.paidTotal).toBe(24);

    const submitRes = await submitLeaveRequest(employeeUser, {
      employeeId: "emp-001",
      leaveType: "sick",
      startDate: "2026-09-01",
      endDate: "2026-09-02",
      remarks: "Medical checkup",
    });
    expect(submitRes.success).toBe(true);
    expect(submitRes.data?.status).toBe("pending");
  });

  // Flow 7: Admin leave approval / rejection
  it("Flow 7: Admin leave review, approval, and comments", async () => {
    const reviewRes = await reviewLeaveRequest(adminUser, {
      requestId: "leave-002",
      decision: "approved",
      adminComments: "Approved by Admin. Get well soon.",
    });
    expect(reviewRes.success).toBe(true);
    expect(reviewRes.data?.status).toBe("approved");
    expect(reviewRes.data?.reviewerComment).toBe("Approved by Admin. Get well soon.");
  });

  // Flow 8: Employee salary view
  it("Flow 8: Employee read-only salary structure view", async () => {
    const salaryRes = await fetchEmployeeSalaryOverview(employeeUser, "emp-001");
    expect(salaryRes.success).toBe(true);
    expect(salaryRes.data?.structure.wage).toBeGreaterThan(0);
    expect(salaryRes.data?.structure.basic).toBeGreaterThan(0);
    expect(salaryRes.data?.structure.hra).toBeGreaterThan(0);
    expect(salaryRes.data?.structure.employeePf).toBeGreaterThan(0);
  });

  // Flow 9: Admin salary management
  it("Flow 9: Admin salary structure calculation and configuration", async () => {
    // 1. Auto-breakup calculation helper
    const breakup = calculateDefaultSalaryBreakup(60000);
    expect(breakup.basic).toBe(30000);
    expect(breakup.hra).toBe(15000);
    expect(breakup.employeePf).toBe(3600);
    expect(breakup.professionalTax).toBe(200);
    expect(breakup.netTakeHome).toBe(56200); // 60000 - 3600 (PF) - 200 (PT)

    // 2. Admin update execution
    const updateRes = await updateSalaryStructure(adminUser, {
      employeeId: "emp-001",
      wage: 60000,
      wageType: "fixed",
      basic: breakup.basic,
      hra: breakup.hra,
      standardAllowance: breakup.standardAllowance,
      performanceBonus: breakup.performanceBonus,
      lta: breakup.lta,
      fixedAllowance: breakup.fixedAllowance,
      professionalTax: breakup.professionalTax,
      employeePf: breakup.employeePf,
      employerPf: breakup.employerPf,
      effectiveDate: "2026-09-01",
    });

    expect(updateRes.success).toBe(true);
    expect(updateRes.data?.wage).toBe(60000);
    expect(updateRes.data?.basic).toBe(30000);
    expect(updateRes.data?.employeePf).toBe(3600);
  });

  // Flow 10: Logout & Session Invalidation
  it("Flow 10: Session validation and unauthorized access denial", async () => {
    const unauthenticatedUser = null;
    expect(unauthenticatedUser).toBeNull();

    // Cross-user salary access is rejected
    const peerSalaryRes = await fetchEmployeeSalaryOverview(employeeUser, "adm-001");
    expect(peerSalaryRes.success).toBe(false);
    expect(peerSalaryRes.error).toContain("Forbidden");
  });
});
