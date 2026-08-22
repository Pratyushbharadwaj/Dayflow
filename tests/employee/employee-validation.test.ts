import { describe, it, expect } from "vitest";
import {
  EmployeeSelfUpdateSchema,
  AdminEmployeeUpdateSchema,
  BankDetailsSchema,
  EmployeeSchema,
} from "@/lib/validation/employee";

describe("Employee Validation Schemas", () => {
  describe("EmployeeSelfUpdateSchema", () => {
    it("validates valid self-editable fields", () => {
      const validPayload = {
        phone: "+91 98765 43210",
        address: "Flat 402, Green Glen Layout, Bangalore",
        profilePictureUrl: "https://example.com/avatar.jpg",
        about: "Software engineer at Dayflow.",
        whatILove: "Building clean UI.",
        interestsHobbies: "Chess and cycling.",
      };

      const res = EmployeeSelfUpdateSchema.safeParse(validPayload);
      expect(res.success).toBe(true);
    });

    it("allows empty optional fields", () => {
      const res = EmployeeSelfUpdateSchema.safeParse({});
      expect(res.success).toBe(true);
    });

    it("rejects invalid URL for profile picture", () => {
      const res = EmployeeSelfUpdateSchema.safeParse({
        profilePictureUrl: "not-a-url",
      });
      expect(res.success).toBe(false);
    });
  });

  describe("BankDetailsSchema", () => {
    it("validates valid Indian bank details", () => {
      const res = BankDetailsSchema.safeParse({
        accountNumber: "987654321012",
        bankName: "HDFC Bank Ltd.",
        ifscCode: "HDFC0001234",
      });
      expect(res.success).toBe(true);
    });

    it("rejects short account numbers or invalid IFSC format", () => {
      const res = BankDetailsSchema.safeParse({
        accountNumber: "123",
        bankName: "HDFC",
        ifscCode: "INVALID IFSC#",
      });
      expect(res.success).toBe(false);
    });
  });

  describe("AdminEmployeeUpdateSchema", () => {
    it("validates full admin employee update with bank details", () => {
      const res = AdminEmployeeUpdateSchema.safeParse({
        name: "Johnathan Doe",
        phone: "+91 98765 43210",
        department: "Engineering",
        jobPosition: "Principal Architect",
        manager: "Sarah Jenkins",
        company: "Dayflow Inc.",
        location: "Bangalore",
        panNumber: "ABCDE1234F",
        uanNumber: "100904587632",
        skills: ["TypeScript", "Rust", "PostgreSQL"],
        bankDetails: {
          accountNumber: "987654321012",
          bankName: "HDFC Bank",
          ifscCode: "HDFC0001234",
        },
      });
      expect(res.success).toBe(true);
    });

    it("rejects empty employee name", () => {
      const res = AdminEmployeeUpdateSchema.safeParse({
        name: "",
      });
      expect(res.success).toBe(false);
    });
  });

  describe("EmployeeSchema", () => {
    it("validates full employee creation entity", () => {
      const res = EmployeeSchema.safeParse({
        loginId: "OIJODO20220001",
        role: "employee",
        name: "John Doe",
        email: "john.doe@company.com",
        department: "Engineering",
      });
      expect(res.success).toBe(true);
    });
  });
});
