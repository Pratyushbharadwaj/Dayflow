import { describe, it, expect } from "vitest";
import { SignUpSchema, SignInSchema, VerifyEmailSchema } from "@/lib/validation/auth";

describe("Authentication Validation Schemas", () => {
  describe("SignUpSchema", () => {
    it("accepts valid employee registration data", () => {
      const validEmployee = {
        employeeId: "OIJODO20260001",
        name: "John Doe",
        email: "john.doe@company.com",
        password: "Password123",
        role: "employee" as const,
      };

      const result = SignUpSchema.safeParse(validEmployee);
      expect(result.success).toBe(true);
    });

    it("accepts valid HR administrator registration data", () => {
      const validHR = {
        employeeId: "OIHR20260001",
        name: "Sarah Admin",
        email: "sarah.hr@company.com",
        password: "SecurePassword99",
        role: "hr" as const,
      };

      const result = SignUpSchema.safeParse(validHR);
      expect(result.success).toBe(true);
    });

    it("rejects password shorter than 8 characters", () => {
      const shortPassword = {
        employeeId: "EMP-001",
        email: "user@company.com",
        password: "Pass1",
        role: "employee" as const,
      };

      const result = SignUpSchema.safeParse(shortPassword);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().fieldErrors.password).toBeDefined();
      }
    });

    it("rejects password missing numbers", () => {
      const noNumberPassword = {
        employeeId: "EMP-001",
        email: "user@company.com",
        password: "PasswordWithoutNumber",
        role: "employee" as const,
      };

      const result = SignUpSchema.safeParse(noNumberPassword);
      expect(result.success).toBe(false);
    });

    it("rejects password missing uppercase letter", () => {
      const noUpperPassword = {
        employeeId: "EMP-001",
        email: "user@company.com",
        password: "password123",
        role: "employee" as const,
      };

      const result = SignUpSchema.safeParse(noUpperPassword);
      expect(result.success).toBe(false);
    });

    it("rejects invalid role selection", () => {
      const invalidRole = {
        employeeId: "EMP-001",
        email: "user@company.com",
        password: "Password123",
        role: "super_admin",
      };

      const result = SignUpSchema.safeParse(invalidRole);
      expect(result.success).toBe(false);
    });

    it("rejects employee ID with invalid characters", () => {
      const invalidId = {
        employeeId: "EMP#001!@$",
        email: "user@company.com",
        password: "Password123",
        role: "employee" as const,
      };

      const result = SignUpSchema.safeParse(invalidId);
      expect(result.success).toBe(false);
    });
  });

  describe("SignInSchema", () => {
    it("accepts valid email and Login ID format", () => {
      const validEmailSignIn = {
        email: "employee@company.com",
        password: "Password123",
      };
      expect(SignInSchema.safeParse(validEmailSignIn).success).toBe(true);

      const validLoginIdSignIn = {
        email: "OIEMP20260001",
        password: "Password123",
      };
      expect(SignInSchema.safeParse(validLoginIdSignIn).success).toBe(true);
    });

    it("rejects identifier shorter than 3 characters", () => {
      const invalidIdentifier = {
        email: "ab",
        password: "Password123",
      };

      const result = SignInSchema.safeParse(invalidIdentifier);
      expect(result.success).toBe(false);
    });

    it("rejects empty password", () => {
      const emptyPassword = {
        email: "user@company.com",
        password: "",
      };

      const result = SignInSchema.safeParse(emptyPassword);
      expect(result.success).toBe(false);
    });
  });

  describe("VerifyEmailSchema", () => {
    it("accepts valid email address for verification query", () => {
      const result = VerifyEmailSchema.safeParse({ email: "user@company.com" });
      expect(result.success).toBe(true);
    });
  });
});
