import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CheckInWidget } from "@/components/attendance/check-in-widget";
import { AttendanceSummaryCards } from "@/components/attendance/attendance-summary-cards";
import { AttendanceTable, AttendanceStatusBadge } from "@/components/attendance/attendance-table";
import { AttendanceViews } from "@/components/attendance/attendance-views";
import { AttendanceRecordWithEmployee, AttendanceSummary } from "@/lib/repositories/attendance";

const mockSummary: AttendanceSummary = {
  totalWorkingDays: 20,
  daysPresent: 18,
  daysLeave: 2,
  daysAbsent: 0,
  daysHalfDay: 1,
  attendanceRate: 95,
  totalWorkHours: 160,
};

const mockRecords: AttendanceRecordWithEmployee[] = [
  {
    id: "rec-1",
    employeeId: "emp-001",
    employeeName: "John Doe",
    employeeLoginId: "OIJODO20220001",
    date: "2026-08-20",
    checkIn: "2026-08-20T09:00:00Z",
    checkOut: "2026-08-20T18:00:00Z",
    workHours: 9.0,
    breakTime: 1.0,
    extraHours: 0.0,
    status: "present",
    createdAt: "2026-08-20T09:00:00Z",
    updatedAt: "2026-08-20T18:00:00Z",
  },
  {
    id: "rec-2",
    employeeId: "emp-002",
    employeeName: "Jane Smith",
    employeeLoginId: "OIJSM20220002",
    date: "2026-08-21",
    checkIn: undefined,
    checkOut: undefined,
    workHours: 0.0,
    breakTime: 0.0,
    extraHours: 0.0,
    status: "leave",
    createdAt: "2026-08-21T00:00:00Z",
    updatedAt: "2026-08-21T00:00:00Z",
  },
];

describe("Attendance UI Components", () => {
  describe("AttendanceStatusBadge", () => {
    it("renders present status with correct text", () => {
      render(<AttendanceStatusBadge status="present" />);
      expect(screen.getByText("Present")).toBeInTheDocument();
    });

    it("renders leave status with correct text", () => {
      render(<AttendanceStatusBadge status="leave" />);
      expect(screen.getByText("On Leave")).toBeInTheDocument();
    });
  });

  describe("AttendanceSummaryCards", () => {
    it("renders key attendance metrics", () => {
      render(<AttendanceSummaryCards summary={mockSummary} />);
      expect(screen.getByText("Total Working Days")).toBeInTheDocument();
      expect(screen.getByText("20")).toBeInTheDocument();
      expect(screen.getByText("Days Present")).toBeInTheDocument();
      expect(screen.getByText("19")).toBeInTheDocument();
      expect(screen.getByText("Approved Leave Days")).toBeInTheDocument();
      expect(screen.getByText("2")).toBeInTheDocument();
      expect(screen.getAllByText("95%").length).toBeGreaterThan(0);
    });
  });

  describe("AttendanceTable", () => {
    it("renders date, times, work hours, and status columns", () => {
      render(<AttendanceTable records={mockRecords} showEmployeeColumn={true} />);
      expect(screen.getByText("2026-08-20")).toBeInTheDocument();
      expect(screen.getByText("2026-08-21")).toBeInTheDocument();
      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("Jane Smith")).toBeInTheDocument();
      expect(screen.getByText("9 hrs")).toBeInTheDocument();
    });

    it("renders empty state when records array is empty", () => {
      render(<AttendanceTable records={[]} emptyTitle="No Logs" emptyDescription="No logs recorded" />);
      expect(screen.getByText("No Logs")).toBeInTheDocument();
      expect(screen.getByText("No logs recorded")).toBeInTheDocument();
    });
  });

  describe("CheckInWidget", () => {
    it("renders tracker header and check in button when not checked in", () => {
      render(<CheckInWidget initialTodayRecord={null} />);
      expect(screen.getByText("Attendance Tracker")).toBeInTheDocument();
      expect(screen.getByText("Not Checked In")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /check in/i })).toBeInTheDocument();
    });

    it("renders check out button when checked in without check out", () => {
      const checkedInRecord: AttendanceRecordWithEmployee = {
        id: "today-1",
        employeeId: "emp-001",
        date: "2026-08-22",
        checkIn: "2026-08-22T09:00:00Z",
        status: "present",
        createdAt: "2026-08-22T09:00:00Z",
        updatedAt: "2026-08-22T09:00:00Z",
      };
      render(<CheckInWidget initialTodayRecord={checkedInRecord} />);
      expect(screen.getByText("In Office")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /check out/i })).toBeInTheDocument();
    });
  });

  describe("AttendanceViews", () => {
    it("filters records by search query", () => {
      render(
        <AttendanceViews
          initialRecords={mockRecords}
          summary={mockSummary}
          showEmployeeColumn={true}
        />
      );
      expect(screen.getByText("2026-08-20")).toBeInTheDocument();
      expect(screen.getByText("2026-08-21")).toBeInTheDocument();

      const searchInput = screen.getByPlaceholderText(/search employee/i);
      fireEvent.change(searchInput, { target: { value: "Jane" } });

      expect(screen.getByText("Jane Smith")).toBeInTheDocument();
      expect(screen.queryByText("John Doe")).not.toBeInTheDocument();
    });
  });
});
