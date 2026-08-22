"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { executeCheckIn, executeCheckOut, AttendanceServiceResult } from "./service";
import { AttendanceRecordWithEmployee } from "@/lib/repositories/attendance";

/**
 * Server action for current user check-in.
 */
export async function checkInAction(
  targetEmployeeId?: string
): Promise<AttendanceServiceResult<AttendanceRecordWithEmployee>> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Unauthorized: Session expired or invalid." };
    }

    const employeeIdToUse = targetEmployeeId || user.employeeId || user.id;
    const res = await executeCheckIn(user, employeeIdToUse);

    if (res.success) {
      revalidatePath("/dashboard/employee/attendance");
      revalidatePath("/dashboard/employee");
      revalidatePath("/dashboard/admin/attendance");
      revalidatePath("/dashboard/admin");
    }

    return res;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to record check-in.";
    return { success: false, error: message };
  }
}

/**
 * Server action for current user check-out.
 */
export async function checkOutAction(
  targetEmployeeId?: string
): Promise<AttendanceServiceResult<AttendanceRecordWithEmployee>> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Unauthorized: Session expired or invalid." };
    }

    const employeeIdToUse = targetEmployeeId || user.employeeId || user.id;
    const res = await executeCheckOut(user, employeeIdToUse);

    if (res.success) {
      revalidatePath("/dashboard/employee/attendance");
      revalidatePath("/dashboard/employee");
      revalidatePath("/dashboard/admin/attendance");
      revalidatePath("/dashboard/admin");
    }

    return res;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to record check-out.";
    return { success: false, error: message };
  }
}
