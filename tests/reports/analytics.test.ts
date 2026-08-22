import { describe, it, expect } from "vitest";
import { generateWorkforceAnalytics } from "@/lib/reports/analytics";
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

describe("Workforce Analytics", () => {
  it("denies regular employee from generating company analytics", async () => {
    const res = await generateWorkforceAnalytics(employeeCaller);
    expect(res.success).toBe(false);
    expect(res.error).toContain("Forbidden");
  });

  it("generates comprehensive department analytics and presence overview for admin", async () => {
    const res = await generateWorkforceAnalytics(adminCaller);
    expect(res.success).toBe(true);
    expect(res.data?.departments.length).toBeGreaterThan(0);
    expect(res.data?.totalHeadcount).toBeGreaterThan(0);
    expect(res.data?.presenceOverview.presentCount).toBeGreaterThanOrEqual(0);
    expect(res.data?.leaveDistribution.paidCount).toBeGreaterThanOrEqual(0);
  });
});
