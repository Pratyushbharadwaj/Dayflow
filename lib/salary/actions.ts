"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { updateSalaryStructure, SalaryServiceResult } from "./service";
import { SalaryStructureUpdateSchema, SalaryStructureUpdateInput } from "@/lib/validation/salary";
import { EmployeeSalaryOverview } from "@/lib/repositories/salary";

/**
 * Server action for updating an employee's salary structure (Admin/HR only).
 */
export async function updateSalaryStructureAction(
  input: SalaryStructureUpdateInput
): Promise<SalaryServiceResult<EmployeeSalaryOverview>> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Unauthorized: Session expired or invalid." };
    }

    const validated = SalaryStructureUpdateSchema.parse(input);
    const res = await updateSalaryStructure(user, validated);

    if (res.success) {
      revalidatePath("/dashboard/employee/payroll");
      revalidatePath("/dashboard/admin/payroll");
      revalidatePath("/dashboard/employee/profile");
      revalidatePath(`/dashboard/admin/employees/${input.employeeId}`);
      revalidatePath("/dashboard/admin/employees");
    }

    return res;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update salary structure.";
    return { success: false, error: message };
  }
}
