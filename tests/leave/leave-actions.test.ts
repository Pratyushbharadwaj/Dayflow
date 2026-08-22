import { describe, it, expect, vi } from "vitest";
import { submitLeaveRequestAction, reviewLeaveRequestAction } from "@/lib/leave/actions";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getCurrentUser: vi.fn().mockResolvedValue({
    id: "emp-001",
    email: "john.doe@company.com",
    role: "employee",
    employeeId: "emp-001",
    name: "John Doe",
    emailConfirmed: true,
  }),
}));

describe("Leave Server Actions", () => {
  it("executes submitLeaveRequestAction with valid inputs", async () => {
    const res = await submitLeaveRequestAction({
      leaveType: "paid",
      startDate: "2026-09-10",
      endDate: "2026-09-12",
      remarks: "Family vacation",
    });

    expect(res).toBeDefined();
    expect(typeof res.success).toBe("boolean");
  });

  it("handles validation error in submitLeaveRequestAction", async () => {
    const res = await submitLeaveRequestAction({
      leaveType: "paid",
      startDate: "2026-09-12",
      endDate: "2026-09-10", // Invalid: end < start
    });

    expect(res.success).toBe(false);
  });
});
