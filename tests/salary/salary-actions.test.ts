import { describe, it, expect, vi } from "vitest";
import { updateSalaryStructureAction } from "@/lib/salary/actions";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getCurrentUser: vi.fn().mockResolvedValue({
    id: "adm-001",
    email: "sarah.jenkins@company.com",
    role: "admin",
    employeeId: "adm-001",
    name: "Sarah Jenkins",
    emailConfirmed: true,
  }),
}));

describe("Salary Server Actions", () => {
  it("executes updateSalaryStructureAction successfully for admin", async () => {
    const res = await updateSalaryStructureAction({
      employeeId: "emp-001",
      wage: 55000,
      wageType: "fixed",
      basic: 27500,
      hra: 13750,
      standardAllowance: 4167,
      performanceBonus: 2290.75,
      lta: 2290.75,
      fixedAllowance: 5001.5,
      professionalTax: 200,
      employeePf: 3300,
      employerPf: 3300,
      effectiveDate: "2026-09-01",
    });

    expect(res).toBeDefined();
    expect(res.success).toBe(true);
    expect(res.data?.wage).toBe(55000);
  });

  it("handles validation failure when components exceed monthly wage", async () => {
    const res = await updateSalaryStructureAction({
      employeeId: "emp-001",
      wage: 50000,
      wageType: "fixed",
      basic: 30000,
      hra: 20000,
      standardAllowance: 10000,
      performanceBonus: 10000,
      lta: 10000,
      fixedAllowance: 10000, // Total = 90,000 > 50,000
      professionalTax: 200,
      employeePf: 3600,
      employerPf: 3600,
      effectiveDate: "2026-09-01",
    });

    expect(res.success).toBe(false);
  });
});
