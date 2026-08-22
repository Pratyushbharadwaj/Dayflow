import { z } from "zod";

export const UserRoleSchema = z.enum(["admin", "hr", "employee"]);

export const BankDetailsSchema = z.object({
  accountNumber: z.string().min(5, "Account number must be at least 5 digits").max(30),
  bankName: z.string().min(2, "Bank name is required").max(100),
  ifscCode: z
    .string()
    .min(4, "IFSC code is required")
    .max(15)
    .regex(/^[A-Z0-9]+$/i, "IFSC code must be alphanumeric"),
});

// Full employee creation / base schema
export const EmployeeSchema = z.object({
  loginId: z.string().min(3),
  role: UserRoleSchema,
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional().or(z.literal("")),
  department: z.string().optional().or(z.literal("")),
  jobPosition: z.string().optional().or(z.literal("")),
  manager: z.string().optional().or(z.literal("")),
  company: z.string().optional().or(z.literal("")),
  location: z.string().optional().or(z.literal("")),
  dateOfJoining: z.string().optional().or(z.literal("")),
  dateOfBirth: z.string().optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  personalEmail: z.string().email().optional().or(z.literal("")),
  gender: z.string().optional().or(z.literal("")),
  nationality: z.string().optional().or(z.literal("")),
  maritalStatus: z.string().optional().or(z.literal("")),
  panNumber: z.string().optional().or(z.literal("")),
  uanNumber: z.string().optional().or(z.literal("")),
  employeeCode: z.string().optional().or(z.literal("")),
  profilePictureUrl: z.string().url().optional().or(z.literal("")),
  resumeUrl: z.string().url().optional().or(z.literal("")),
  skills: z.array(z.string()).optional(),
  certifications: z.array(z.string()).optional(),
  about: z.string().max(1000).optional().or(z.literal("")),
  whatILove: z.string().max(1000).optional().or(z.literal("")),
  interestsHobbies: z.string().max(1000).optional().or(z.literal("")),
});

// Admin employee creation schema for HR provisioning
export const AdminEmployeeCreateSchema = z.object({
  name: z.string().min(1, "Full name is required").max(100),
  email: z.string().email("Please enter a valid work email address"),
  department: z.string().min(1, "Department is required").max(100),
  jobPosition: z.string().min(1, "Job position is required").max(100),
  role: UserRoleSchema.default("employee"),
  phone: z.string().max(20).optional().or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters").optional().or(z.literal("")),
  company: z.string().optional().or(z.literal("")),
  location: z.string().optional().or(z.literal("")),
});

// Self-update schema: Strictly what normal employees can edit per PRD Section 6.2
export const EmployeeSelfUpdateSchema = z.object({
  phone: z.string().max(20, "Phone must be less than 20 characters").optional().or(z.literal("")),
  address: z.string().max(300, "Address must be less than 300 characters").optional().or(z.literal("")),
  profilePictureUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  about: z.string().max(1000, "About section maximum 1000 characters").optional().or(z.literal("")),
  whatILove: z.string().max(1000, "Maximum 1000 characters").optional().or(z.literal("")),
  interestsHobbies: z.string().max(1000, "Maximum 1000 characters").optional().or(z.literal("")),
});

// Admin-update schema: Full managerial control over employee profile fields and bank details
export const AdminEmployeeUpdateSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  phone: z.string().max(20).optional().or(z.literal("")),
  department: z.string().max(100).optional().or(z.literal("")),
  jobPosition: z.string().max(100).optional().or(z.literal("")),
  manager: z.string().max(100).optional().or(z.literal("")),
  company: z.string().max(100).optional().or(z.literal("")),
  location: z.string().max(100).optional().or(z.literal("")),
  dateOfJoining: z.string().optional().or(z.literal("")),
  dateOfBirth: z.string().optional().or(z.literal("")),
  address: z.string().max(300).optional().or(z.literal("")),
  personalEmail: z.string().email().optional().or(z.literal("")),
  gender: z.string().optional().or(z.literal("")),
  nationality: z.string().optional().or(z.literal("")),
  maritalStatus: z.string().optional().or(z.literal("")),
  panNumber: z.string().max(20).optional().or(z.literal("")),
  uanNumber: z.string().max(20).optional().or(z.literal("")),
  employeeCode: z.string().max(50).optional().or(z.literal("")),
  profilePictureUrl: z.string().url().optional().or(z.literal("")),
  resumeUrl: z.string().url().optional().or(z.literal("")),
  skills: z.array(z.string()).optional(),
  certifications: z.array(z.string()).optional(),
  about: z.string().max(1000).optional().or(z.literal("")),
  whatILove: z.string().max(1000).optional().or(z.literal("")),
  interestsHobbies: z.string().max(1000).optional().or(z.literal("")),
  bankDetails: BankDetailsSchema.optional(),
});

export type EmployeeInput = z.infer<typeof EmployeeSchema>;
export type AdminEmployeeCreateInput = z.input<typeof AdminEmployeeCreateSchema>;
export type EmployeeSelfUpdateInput = z.infer<typeof EmployeeSelfUpdateSchema>;
export type AdminEmployeeUpdateInput = z.infer<typeof AdminEmployeeUpdateSchema>;
export type BankDetailsInput = z.infer<typeof BankDetailsSchema>;
