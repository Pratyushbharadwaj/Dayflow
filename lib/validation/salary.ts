import { z } from "zod";

export const SalaryStructureUpdateSchema = z
  .object({
    employeeId: z.string().min(1, "Employee ID is required"),
    wage: z.number().min(0, "Monthly wage must be positive"),
    wageType: z.literal("fixed").default("fixed"),
    basic: z.number().min(0, "Basic salary must be positive"),
    hra: z.number().min(0, "HRA must be positive"),
    standardAllowance: z.number().min(0, "Standard allowance must be positive"),
    performanceBonus: z.number().min(0, "Performance bonus must be positive"),
    lta: z.number().min(0, "LTA must be positive"),
    fixedAllowance: z.number().min(0, "Fixed allowance must be positive"),
    professionalTax: z.number().min(0, "Professional tax must be positive"),
    employeePf: z.number().min(0, "Employee PF must be positive"),
    employerPf: z.number().min(0, "Employer PF must be positive"),
    effectiveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Effective date must be in YYYY-MM-DD format"),
  })
  .refine(
    (data) => {
      const totalEarnings =
        data.basic +
        data.hra +
        data.standardAllowance +
        data.performanceBonus +
        data.lta +
        data.fixedAllowance;

      // Allow 1 rupee rounding tolerance
      return totalEarnings <= data.wage + 1.0;
    },
    {
      message: "Sum of salary components cannot exceed the total monthly wage",
      path: ["fixedAllowance"],
    }
  );

export const SalaryStructureSchema = SalaryStructureUpdateSchema;
export type SalaryStructureUpdateInput = z.infer<typeof SalaryStructureUpdateSchema>;
