import { describe, it, expect } from "vitest";
import { SalaryStructureUpdateSchema } from "@/lib/validation/salary";

describe("Salary Validation Schema", () => {
  it("validates a compliant salary structure payload", () => {
    const validData = {
      employeeId: "emp-001",
      wage: 50000,
      wageType: "fixed" as const,
      basic: 25000,
      hra: 12500,
      standardAllowance: 4167,
      performanceBonus: 2082.5,
      lta: 2082.5,
      fixedAllowance: 4168,
      professionalTax: 200,
      employeePf: 3000,
      employerPf: 3000,
      effectiveDate: "2026-08-01",
    };

    const result = SalaryStructureUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("rejects when sum of salary components exceeds monthly wage", () => {
    const overflownData = {
      employeeId: "emp-001",
      wage: 50000,
      wageType: "fixed" as const,
      basic: 30000,
      hra: 20000,
      standardAllowance: 5000,
      performanceBonus: 5000,
      lta: 5000,
      fixedAllowance: 10000, // Total = 75,000 > 50,000
      professionalTax: 200,
      employeePf: 3600,
      employerPf: 3600,
      effectiveDate: "2026-08-01",
    };

    const result = SalaryStructureUpdateSchema.safeParse(overflownData);
    expect(result.success).toBe(false);
  });

  it("rejects negative monetary values", () => {
    const negativeData = {
      employeeId: "emp-001",
      wage: -50000,
      wageType: "fixed" as const,
      basic: 25000,
      hra: 12500,
      standardAllowance: 4167,
      performanceBonus: 2082.5,
      lta: 2082.5,
      fixedAllowance: 4168,
      professionalTax: 200,
      employeePf: 3000,
      employerPf: 3000,
      effectiveDate: "2026-08-01",
    };

    const result = SalaryStructureUpdateSchema.safeParse(negativeData);
    expect(result.success).toBe(false);
  });
});
