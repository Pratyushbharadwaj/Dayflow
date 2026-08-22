"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { submitLeaveRequest, reviewLeaveRequest, LeaveServiceResult } from "./service";
import { LeaveRequestCreateSchema, LeaveReviewSchema, LeaveRequestCreateInput, LeaveReviewInput } from "@/lib/validation/leave";
import { TimeOffRequest } from "@/types";

/**
 * Server action for submitting a time-off / leave request.
 */
export async function submitLeaveRequestAction(
  input: LeaveRequestCreateInput
): Promise<LeaveServiceResult<TimeOffRequest>> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Unauthorized: Session expired or invalid." };
    }

    const validated = LeaveRequestCreateSchema.parse(input);
    const res = await submitLeaveRequest(user, validated);

    if (res.success) {
      revalidatePath("/dashboard/employee/time-off");
      revalidatePath("/dashboard/employee");
      revalidatePath("/dashboard/admin/time-off");
      revalidatePath("/dashboard/admin");
    }

    return res;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to submit leave request.";
    return { success: false, error: message };
  }
}

/**
 * Server action for reviewing (Approve / Reject) a leave request.
 */
export async function reviewLeaveRequestAction(
  input: LeaveReviewInput
): Promise<LeaveServiceResult<TimeOffRequest>> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Unauthorized: Session expired or invalid." };
    }

    const validated = LeaveReviewSchema.parse(input);
    const res = await reviewLeaveRequest(user, validated);

    if (res.success) {
      revalidatePath("/dashboard/employee/time-off");
      revalidatePath("/dashboard/employee");
      revalidatePath("/dashboard/admin/time-off");
      revalidatePath("/dashboard/admin");
      revalidatePath("/dashboard/employee/attendance");
      revalidatePath("/dashboard/admin/attendance");
    }

    return res;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to review leave request.";
    return { success: false, error: message };
  }
}
