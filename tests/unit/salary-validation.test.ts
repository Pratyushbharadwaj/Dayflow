import { describe, it, expect } from "vitest";
import { SalaryStructureSchema } from "@/lib/validation/salary";

describe("Salary Structure Validation Rules", () => {
  it("accepts a valid salary breakdown where components equal monthly wage", () => {
    const validData = {
      employeeId: "emp-123",
      wage: 50000,
      wageType: "fixed" as const,
      basic: 25000, // 50%
      hra: 12500,   // 50% of Basic
      standardAllowance: 4167,
      performanceBonus: 4165,
      lta: 4165,
      fixedAllowance: 3, // remainder
      professionalTax: 200,
      employeePf: 3000, // 12% of Basic
      employerPf: 3000, // 12% of Basic
      effectiveDate: "2026-01-01",
    };

    const result = SalaryStructureSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("rejects salary structure if sum of components exceeds defined wage", () => {
    const invalidData = {
      employeeId: "emp-123",
      wage: 50000,
      wageType: "fixed" as const,
      basic: 30000,
      hra: 15000,
      standardAllowance: 5000,
      performanceBonus: 5000,
      lta: 5000,
      fixedAllowance: 1000, // Total = 56,000 > 50,000
      professionalTax: 200,
      employeePf: 3600,
      employerPf: 3600,
      effectiveDate: "2026-01-01",
    };

    const result = SalaryStructureSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});
