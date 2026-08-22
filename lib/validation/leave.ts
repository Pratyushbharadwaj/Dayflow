import { z } from "zod";

export const LeaveTypeSchema = z.enum(["paid", "sick", "unpaid"]);
export const LeaveStatusSchema = z.enum(["pending", "approved", "rejected"]);

export const LeaveRequestCreateSchema = z
  .object({
    employeeId: z.string().optional(),
    leaveType: LeaveTypeSchema,
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Start date must be in YYYY-MM-DD format"),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "End date must be in YYYY-MM-DD format"),
    remarks: z.string().max(500, "Remarks cannot exceed 500 characters").optional().or(z.literal("")),
    attachmentUrl: z.string().url("Attachment must be a valid URL").optional().or(z.literal("")),
  })
  .refine(
    (data) => {
      const start = new Date(data.startDate + "T00:00:00").getTime();
      const end = new Date(data.endDate + "T00:00:00").getTime();
      return end >= start;
    },
    {
      message: "End date must be greater than or equal to start date",
      path: ["endDate"],
    }
  );

export const LeaveReviewSchema = z.object({
  requestId: z.string().min(1, "Request ID is required"),
  decision: z.enum(["approved", "rejected"]),
  adminComments: z.string().max(500, "Comments cannot exceed 500 characters").optional().or(z.literal("")),
});

export const LeaveFilterSchema = z.object({
  employeeId: z.string().optional(),
  status: LeaveStatusSchema.optional(),
  leaveType: LeaveTypeSchema.optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  searchQuery: z.string().optional(),
});

export type LeaveRequestCreateInput = z.infer<typeof LeaveRequestCreateSchema>;
export type LeaveReviewInput = z.infer<typeof LeaveReviewSchema>;
export type LeaveFilterInput = z.infer<typeof LeaveFilterSchema>;
