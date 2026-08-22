import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SalaryOverviewCards } from "@/components/salary/salary-overview-cards";
import { SalaryComponentsTable } from "@/components/salary/salary-components-table";
import { EditSalaryDialog } from "@/components/salary/edit-salary-dialog";
import { SalaryViews } from "@/components/salary/salary-views";
import { SalaryBreakupCalculation, EmployeeSalaryOverview } from "@/lib/repositories/salary";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

const mockBreakup: SalaryBreakupCalculation = {
  wage: 50000,
  basic: 25000,
  hra: 12500,
  standardAllowance: 4167,
  performanceBonus: 2082.5,
  lta: 2082.5,
  fixedAllowance: 4168,
  professionalTax: 200,
  employeePf: 3000,
  employerPf: 3000,
  totalEarnings: 50000,
  totalDeductions: 3200,
  netTakeHome: 46800,
  annualCtc: 600000,
};

const mockSalary: EmployeeSalaryOverview = {
  id: "sal-001",
  employeeId: "emp-001",
  employeeName: "John Doe",
  employeeLoginId: "OIJODO20220001",
  employeeDepartment: "Engineering",
  employeeJobPosition: "Senior Engineer",
  wage: 50000,
  wageType: "fixed",
  basic: 25000,
  hra: 12500,
  standardAllowance: 4167,
  performanceBonus: 2082.5,
  lta: 2082.5,
  fixedAllowance: 4168,
  professionalTax: 200,
  employeePf: 3000,
  employerPf: 3000,
  effectiveDate: "2026-08-01",
  createdAt: "2026-08-01T00:00:00Z",
  updatedAt: "2026-08-01T00:00:00Z",
};

describe("Salary UI Components", () => {
  describe("SalaryOverviewCards", () => {
    it("renders monthly wage, annual CTC, deductions, and net take-home", () => {
      render(<SalaryOverviewCards breakup={mockBreakup} />);
      expect(screen.getByText("₹50,000")).toBeInTheDocument();
      expect(screen.getByText("₹6,00,000")).toBeInTheDocument();
      expect(screen.getByText("₹3,200")).toBeInTheDocument();
      expect(screen.getAllByText("₹46,800").length).toBeGreaterThan(0);
    });
  });

  describe("SalaryComponentsTable", () => {
    it("renders earnings components and statutory deductions breakdown", () => {
      render(<SalaryComponentsTable salary={mockSalary} />);
      expect(screen.getByText("Basic Salary")).toBeInTheDocument();
      expect(screen.getByText("House Rent Allowance (HRA)")).toBeInTheDocument();
      expect(screen.getByText("Employee Provident Fund (PF)")).toBeInTheDocument();
      expect(screen.getByText("Professional Tax (PT)")).toBeInTheDocument();
      expect(screen.getByText("₹25,000")).toBeInTheDocument();
      expect(screen.getByText("₹12,500")).toBeInTheDocument();
    });
  });

  describe("EditSalaryDialog", () => {
    it("renders configuration form and auto-calculate trigger", () => {
      render(
        <EditSalaryDialog
          salary={mockSalary}
          open={true}
          onOpenChange={vi.fn()}
          employeeName="John Doe"
        />
      );

      expect(screen.getByText(/Configure Salary Structure/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /auto-calculate breakup/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /save salary structure/i })).toBeInTheDocument();
    });
  });

  describe("SalaryViews", () => {
    it("renders read-only notice for employee view", () => {
      render(
        <SalaryViews
          initialStructure={mockSalary}
          breakup={mockBreakup}
          isAdminView={false}
        />
      );

      expect(screen.getByText(/Salary information is/i)).toBeInTheDocument();
      expect(screen.getByText("read-only")).toBeInTheDocument();
    });

    it("renders workforce table and search filter for admin view", () => {
      render(
        <SalaryViews
          records={[mockSalary]}
          isAdminView={true}
        />
      );

      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getAllByText("Engineering").length).toBeGreaterThan(0);
      expect(screen.getByRole("button", { name: /configure/i })).toBeInTheDocument();

      const searchInput = screen.getByPlaceholderText(/search employee/i);
      fireEvent.change(searchInput, { target: { value: "Unknown" } });

      expect(screen.getByText("No Salary Structures Found")).toBeInTheDocument();
    });
  });
});
