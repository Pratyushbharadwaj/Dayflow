import { describe, it, expect } from "vitest";
import {
  CheckInSchema,
  CheckOutSchema,
  AttendanceFilterSchema,
  AttendanceStatusSchema,
} from "@/lib/validation/attendance";

describe("Attendance Validation Schemas", () => {
  describe("AttendanceStatusSchema", () => {
    it("accepts valid attendance statuses", () => {
      expect(AttendanceStatusSchema.safeParse("present").success).toBe(true);
      expect(AttendanceStatusSchema.safeParse("absent").success).toBe(true);
      expect(AttendanceStatusSchema.safeParse("half_day").success).toBe(true);
      expect(AttendanceStatusSchema.safeParse("leave").success).toBe(true);
    });

    it("rejects invalid status values", () => {
      expect(AttendanceStatusSchema.safeParse("holiday").success).toBe(false);
      expect(AttendanceStatusSchema.safeParse("late").success).toBe(false);
    });
  });

  describe("CheckInSchema", () => {
    it("validates valid check-in inputs", () => {
      const result = CheckInSchema.safeParse({
        employeeId: "emp-001",
        timestamp: "2026-08-22T09:00:00Z",
        date: "2026-08-22",
      });
      expect(result.success).toBe(true);
    });

    it("rejects check-in without employeeId", () => {
      const result = CheckInSchema.safeParse({});
      expect(result.success).toBe(false);
    });
  });

  describe("CheckOutSchema", () => {
    it("validates valid check-out inputs", () => {
      const result = CheckOutSchema.safeParse({
        employeeId: "emp-001",
        timestamp: "2026-08-22T18:00:00Z",
      });
      expect(result.success).toBe(true);
    });
  });

  describe("AttendanceFilterSchema", () => {
    it("parses valid filter params", () => {
      const result = AttendanceFilterSchema.safeParse({
        startDate: "2026-08-01",
        endDate: "2026-08-31",
        status: "present",
        viewMode: "weekly",
      });
      expect(result.success).toBe(true);
    });
  });
});
