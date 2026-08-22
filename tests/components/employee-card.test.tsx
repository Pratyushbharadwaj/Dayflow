import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { EmployeeCard } from "@/components/employees/employee-card";
import { Employee } from "@/types";

const mockEmployee: Employee = {
  id: "emp-001",
  loginId: "OIJODO20220001",
  role: "employee",
  name: "John Doe",
  email: "john.doe@company.com",
  department: "Engineering",
  jobPosition: "Senior Engineer",
  createdAt: "2022-04-15T09:00:00Z",
  updatedAt: "2026-08-20T10:30:00Z",
};

describe("EmployeeCard", () => {
  it("renders employee details, position, department, and status", () => {
    render(<EmployeeCard employee={mockEmployee} status="present" />);

    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("OIJODO20220001")).toBeInTheDocument();
    expect(screen.getByText("Senior Engineer")).toBeInTheDocument();
    expect(screen.getByText("Engineering")).toBeInTheDocument();
    expect(screen.getByText("Present")).toBeInTheDocument();
  });

  it("renders on leave status correctly", () => {
    render(<EmployeeCard employee={mockEmployee} status="leave" />);
    expect(screen.getByText("On Leave")).toBeInTheDocument();
  });

  it("handles onView callback when clicked", () => {
    const handleView = vi.fn();
    render(<EmployeeCard employee={mockEmployee} onView={handleView} />);

    const cardButton = screen.getByRole("button");
    fireEvent.click(cardButton);
    expect(handleView).toHaveBeenCalledWith(mockEmployee);
  });
});
