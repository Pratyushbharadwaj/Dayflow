import { z } from "zod";

export const AttendanceStatusSchema = z.enum(["present", "absent", "half_day", "leave"]);

export const CheckInSchema = z.object({
  employeeId: z.string().min(1, "Employee ID is required"),
  timestamp: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format").optional(),
});

export const CheckOutSchema = z.object({
  employeeId: z.string().min(1, "Employee ID is required"),
  timestamp: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format").optional(),
});

export const AttendanceFilterSchema = z.object({
  employeeId: z.string().optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: AttendanceStatusSchema.optional(),
  viewMode: z.enum(["daily", "weekly", "monthly", "all"]).default("weekly"),
  searchQuery: z.string().optional(),
});

export type CheckInInput = z.infer<typeof CheckInSchema>;
export type CheckOutInput = z.infer<typeof CheckOutSchema>;
export type AttendanceFilterInput = z.infer<typeof AttendanceFilterSchema>;
