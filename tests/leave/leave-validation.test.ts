import { describe, it, expect } from "vitest";
import {
  LeaveTypeSchema,
  LeaveStatusSchema,
  LeaveRequestCreateSchema,
  LeaveReviewSchema,
} from "@/lib/validation/leave";

describe("Leave Validation Schemas", () => {
  describe("LeaveTypeSchema", () => {
    it("validates valid leave types", () => {
      expect(LeaveTypeSchema.safeParse("paid").success).toBe(true);
      expect(LeaveTypeSchema.safeParse("sick").success).toBe(true);
      expect(LeaveTypeSchema.safeParse("unpaid").success).toBe(true);
    });

    it("rejects invalid leave types", () => {
      expect(LeaveTypeSchema.safeParse("maternity").success).toBe(false);
      expect(LeaveTypeSchema.safeParse("casual").success).toBe(false);
    });
  });

  describe("LeaveStatusSchema", () => {
    it("validates valid statuses", () => {
      expect(LeaveStatusSchema.safeParse("pending").success).toBe(true);
      expect(LeaveStatusSchema.safeParse("approved").success).toBe(true);
      expect(LeaveStatusSchema.safeParse("rejected").success).toBe(true);
    });
  });

  describe("LeaveRequestCreateSchema", () => {
    it("validates valid leave request payload", () => {
      const result = LeaveRequestCreateSchema.safeParse({
        employeeId: "emp-001",
        leaveType: "paid",
        startDate: "2026-08-25",
        endDate: "2026-08-26",
        remarks: "Vacation",
      });
      expect(result.success).toBe(true);
    });

    it("rejects end date earlier than start date", () => {
      const result = LeaveRequestCreateSchema.safeParse({
        employeeId: "emp-001",
        leaveType: "paid",
        startDate: "2026-08-26",
        endDate: "2026-08-25",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("LeaveReviewSchema", () => {
    it("validates review decision", () => {
      const result = LeaveReviewSchema.safeParse({
        requestId: "leave-001",
        decision: "approved",
        adminComments: "Approved.",
      });
      expect(result.success).toBe(true);
    });
  });
});
