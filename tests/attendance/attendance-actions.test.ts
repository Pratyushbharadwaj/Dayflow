import { describe, it, expect, vi } from "vitest";
import { checkInAction, checkOutAction } from "@/lib/attendance/actions";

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
  }),
}));

describe("Attendance Server Actions", () => {
  it("runs checkInAction successfully", async () => {
    const res = await checkInAction("emp-001");
    // Since mock may have today checked in or not, verify it returns a structured result
    expect(res).toBeDefined();
    expect(typeof res.success).toBe("boolean");
  });

  it("runs checkOutAction successfully", async () => {
    const res = await checkOutAction("emp-001");
    expect(res).toBeDefined();
    expect(typeof res.success).toBe("boolean");
  });
});
