import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { AttendanceTrendChart } from "@/components/dashboard/attendance-trend-chart";
import { EmployeeGrid } from "@/components/employees/employee-grid";
import { Employee } from "@/types";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/dashboard/admin",
}));

const mockEmployeesList: Employee[] = [
  {
    id: "emp-001",
    loginId: "OIJODO20220001",
    role: "employee",
    name: "John Doe",
    email: "john@company.com",
    department: "Engineering",
    jobPosition: "Senior Engineer",
    createdAt: "2022-04-15T09:00:00Z",
    updatedAt: "2026-08-20T10:30:00Z",
  },
  {
    id: "adm-001",
    loginId: "OIADM20260001",
    role: "admin",
    name: "Sarah Jenkins",
    email: "sarah@company.com",
    department: "Human Resources",
    jobPosition: "VP of People",
    createdAt: "2020-01-10T09:00:00Z",
    updatedAt: "2026-08-20T10:30:00Z",
  },
];

describe("Dashboard Components", () => {
  describe("QuickActions", () => {
    it("renders employee shortcuts for employee role", () => {
      render(<QuickActions role="employee" />);
      expect(screen.getByText("My Profile")).toBeInTheDocument();
      expect(screen.getByText("Daily Attendance")).toBeInTheDocument();
      expect(screen.getByText("Request Time-Off")).toBeInTheDocument();
      expect(screen.getByText("Salary Breakdown")).toBeInTheDocument();
    });

    it("renders administrative shortcuts for admin role", () => {
      render(<QuickActions role="admin" />);
      expect(screen.getByText("Workforce Directory")).toBeInTheDocument();
      expect(screen.getByText("Attendance Monitor")).toBeInTheDocument();
      expect(screen.getByText("Leave Approvals")).toBeInTheDocument();
      expect(screen.getByText("Salary Configuration")).toBeInTheDocument();
    });
  });

  describe("RecentActivity", () => {
    it("renders chronological items", () => {
      render(
        <RecentActivity
          items={[
            {
              id: "1",
              title: "Checked in",
              description: "Work shift started",
              timestamp: "09:00 AM",
              type: "attendance",
            },
          ]}
        />
      );
      expect(screen.getByText("Checked in")).toBeInTheDocument();
      expect(screen.getByText("Work shift started")).toBeInTheDocument();
      expect(screen.getByText("09:00 AM")).toBeInTheDocument();
    });

    it("renders empty state when items array is empty", () => {
      render(<RecentActivity items={[]} />);
      expect(screen.getByText("No Recent Activity")).toBeInTheDocument();
    });
  });

  describe("AttendanceTrendChart", () => {
    it("renders week days and rate summary", () => {
      render(<AttendanceTrendChart />);
      expect(screen.getByText("Weekly Attendance Trend")).toBeInTheDocument();
      expect(screen.getByText("Mon")).toBeInTheDocument();
      expect(screen.getByText("Fri")).toBeInTheDocument();
    });
  });

  describe("EmployeeGrid", () => {
    it("filters employees by search query", () => {
      render(<EmployeeGrid employees={mockEmployeesList} />);
      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("Sarah Jenkins")).toBeInTheDocument();

      const searchInput = screen.getByPlaceholderText(/search by name/i);
      fireEvent.change(searchInput, { target: { value: "Sarah" } });

      expect(screen.getByText("Sarah Jenkins")).toBeInTheDocument();
      expect(screen.queryByText("John Doe")).not.toBeInTheDocument();
    });
  });
});
