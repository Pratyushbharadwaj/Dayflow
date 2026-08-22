import { z } from "zod";

export const RoleEnum = z.enum(["employee", "hr", "admin"], {
  errorMap: () => ({ message: "Please select a valid role: Employee, HR, or Admin" }),
});

export const SignUpSchema = z.object({
  employeeId: z
    .string()
    .min(3, "Employee ID must be at least 3 characters")
    .max(30, "Employee ID must not exceed 30 characters")
    .regex(/^[A-Za-z0-9_-]+$/, "Employee ID can only contain letters, numbers, hyphens, and underscores"),
  name: z.string().min(2, "Full name must be at least 2 characters").optional(),
  email: z.string().email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  role: RoleEnum,
});

export const SignInSchema = z.object({
  email: z
    .string()
    .min(3, "Please enter your Email or Login ID")
    .max(100, "Identifier must not exceed 100 characters"),
  password: z.string().min(1, "Password is required"),
});

export const VerifyEmailSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  token: z.string().optional(),
});

export type SignUpInput = z.infer<typeof SignUpSchema>;
export type SignInInput = z.infer<typeof SignInSchema>;
export type VerifyEmailInput = z.infer<typeof VerifyEmailSchema>;
