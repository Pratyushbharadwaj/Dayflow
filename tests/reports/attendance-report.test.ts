import { describe, it, expect } from "vitest";
import {
  generateAttendanceReport,
  exportAttendanceReportToCsv,
} from "@/lib/reports/attendance-report";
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

describe("Attendance Reports", () => {
  it("generates attendance summary report for employee own records", async () => {
    const res = await generateAttendanceReport(employeeCaller, {
      employeeId: "emp-001",
      startDate: "2026-08-01",
      endDate: "2026-08-31",
    });

    expect(res.success).toBe(true);
    expect(res.data).toBeDefined();
    expect(res.data?.items.length).toBe(1);
    expect(res.data?.period.startDate).toBe("2026-08-01");
    expect(res.data?.period.endDate).toBe("2026-08-31");
  });

  it("denies employee from requesting attendance report of another employee", async () => {
    const res = await generateAttendanceReport(employeeCaller, {
      employeeId: "adm-001",
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain("Forbidden");
  });

  it("allows admin to generate organization attendance report across all employees", async () => {
    const res = await generateAttendanceReport(adminCaller, {
      startDate: "2026-08-01",
      endDate: "2026-08-31",
    });

    expect(res.success).toBe(true);
    expect(res.data?.items.length).toBeGreaterThan(0);
    expect(res.data?.avgAttendanceRate).toBeGreaterThanOrEqual(0);
  });

  it("exports attendance report correctly to CSV format", async () => {
    const res = await generateAttendanceReport(adminCaller);
    expect(res.success).toBe(true);

    const csv = exportAttendanceReportToCsv(res.data!);
    expect(csv).toContain("Employee ID");
    expect(csv).toContain("Attendance Rate (%)");
    expect(csv).toContain("Total Work Hours");
  });
});
