import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProfileHeader } from "@/components/profile/profile-header";
import { ProfileTabs } from "@/components/profile/profile-tabs";
import { EditSelfProfileDialog } from "@/components/profile/edit-self-profile-dialog";
import { AdminEditEmployeeDialog } from "@/components/profile/admin-edit-employee-dialog";
import { Employee, BankDetails, SalaryStructure } from "@/types";

const mockEmployee: Employee = {
  id: "emp-001",
  loginId: "OIJODO20220001",
  role: "employee",
  name: "John Doe",
  email: "john.doe@company.com",
  personalEmail: "john.personal@example.com",
  phone: "+91 98765 43210",
  department: "Engineering",
  jobPosition: "Senior Engineer",
  manager: "Sarah Jenkins",
  company: "Dayflow Inc.",
  location: "Bangalore",
  dateOfJoining: "2022-04-15",
  dateOfBirth: "1994-08-22",
  address: "Flat 402, Green Glen Layout, Bangalore",
  panNumber: "ABCDE1234F",
  uanNumber: "100904587632",
  employeeCode: "EMP-089",
  skills: ["TypeScript", "Next.js", "PostgreSQL"],
  certifications: ["AWS Certified Solutions Architect"],
  about: "Full stack engineer at Dayflow.",
  whatILove: "Building clean UI.",
  interestsHobbies: "Chess and cycling.",
  createdAt: "2022-04-15T09:00:00Z",
  updatedAt: "2026-08-20T10:30:00Z",
};

const mockBankDetails: BankDetails = {
  id: "bank-001",
  employeeId: "emp-001",
  accountNumber: "98765432109876",
  bankName: "HDFC Bank Ltd.",
  ifscCode: "HDFC0001234",
  createdAt: "2022-04-15T09:00:00Z",
  updatedAt: "2026-08-20T10:30:00Z",
};

const mockSalaryStructure: SalaryStructure = {
  id: "sal-001",
  employeeId: "emp-001",
  wage: 150000,
  wageType: "fixed",
  basic: 75000,
  hra: 37500,
  standardAllowance: 10000,
  performanceBonus: 12500,
  lta: 5000,
  fixedAllowance: 10000,
  professionalTax: 200,
  employeePf: 9000,
  employerPf: 9000,
  effectiveDate: "2024-04-01",
  createdAt: "2022-04-15T09:00:00Z",
  updatedAt: "2026-08-20T10:30:00Z",
};

describe("Profile Components", () => {
  describe("ProfileHeader", () => {
    it("renders employee details, role badge, and edit button", () => {
      const handleEdit = vi.fn();
      render(
        <ProfileHeader
          employee={mockEmployee}
          viewerRole="employee"
          isSelf={true}
          onOpenEdit={handleEdit}
        />
      );

      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("OIJODO20220001")).toBeInTheDocument();
      expect(screen.getByText("Senior Engineer")).toBeInTheDocument();
      expect(screen.getByText("Engineering")).toBeInTheDocument();

      const editBtn = screen.getByRole("button", { name: /edit profile/i });
      fireEvent.click(editBtn);
      expect(handleEdit).toHaveBeenCalled();
    });
  });

  describe("ProfileTabs", () => {
    it("switches tabs and displays structured personal and job data", () => {
      render(
        <ProfileTabs
          employee={mockEmployee}
          bankDetails={mockBankDetails}
          salaryStructure={mockSalaryStructure}
          viewerRole="employee"
          isSelf={true}
        />
      );

      // Main Info tab default content
      expect(screen.getByText("Job & Organization")).toBeInTheDocument();
      expect(screen.getByText("Sarah Jenkins")).toBeInTheDocument();
      expect(screen.getByText("Flat 402, Green Glen Layout, Bangalore")).toBeInTheDocument();

      // Switch to Private Information tab
      fireEvent.click(screen.getByRole("tab", { name: /private information/i }));
      expect(screen.getByText("ABCDE1234F")).toBeInTheDocument();
      expect(screen.getByText("100904587632")).toBeInTheDocument();
      expect(screen.getByText("TypeScript")).toBeInTheDocument();

      // Switch to Bank Details tab
      fireEvent.click(screen.getByRole("tab", { name: /bank details/i }));
      expect(screen.getByText("HDFC Bank Ltd.")).toBeInTheDocument();
      expect(screen.getByText("98765432109876")).toBeInTheDocument();
      expect(screen.getByText("HDFC0001234")).toBeInTheDocument();

      // Switch to Salary Info tab
      fireEvent.click(screen.getByRole("tab", { name: /salary info/i }));
      expect(screen.getByText("Salary Structure Breakdown")).toBeInTheDocument();
      expect(screen.getByText("Total Monthly Wage")).toBeInTheDocument();
    });

    it("displays access denied lock when unauthorized viewer opens salary info", () => {
      render(
        <ProfileTabs
          employee={mockEmployee}
          bankDetails={mockBankDetails}
          salaryStructure={mockSalaryStructure}
          viewerRole="employee"
          isSelf={false}
        />
      );

      fireEvent.click(screen.getByRole("tab", { name: /salary info/i }));
      expect(screen.getByText("Salary Information Protected")).toBeInTheDocument();
    });
  });

  describe("EditSelfProfileDialog", () => {
    it("renders self-editable input fields", () => {
      render(
        <EditSelfProfileDialog
          employee={mockEmployee}
          open={true}
          onOpenChange={vi.fn()}
        />
      );

      expect(screen.getByText("Edit Personal Profile")).toBeInTheDocument();
      expect(screen.getByDisplayValue("+91 98765 43210")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Flat 402, Green Glen Layout, Bangalore")).toBeInTheDocument();
    });
  });

  describe("AdminEditEmployeeDialog", () => {
    it("renders full administrative editing fields including bank details", () => {
      render(
        <AdminEditEmployeeDialog
          employee={mockEmployee}
          bankDetails={mockBankDetails}
          open={true}
          onOpenChange={vi.fn()}
        />
      );

      expect(screen.getByText(/manage employee profile/i)).toBeInTheDocument();
      expect(screen.getByDisplayValue("Engineering")).toBeInTheDocument();
      expect(screen.getByDisplayValue("HDFC Bank Ltd.")).toBeInTheDocument();
    });
  });
});
