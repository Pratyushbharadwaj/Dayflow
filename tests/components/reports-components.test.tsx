import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AttendanceReportView } from "@/components/reports/attendance-report-view";
import { SalaryReportView } from "@/components/reports/salary-report-view";
import { AnalyticsOverview } from "@/components/reports/analytics-overview";
import { ReportTabs } from "@/components/reports/report-tabs";
import { AttendanceReportSummary, SalaryReportSummary } from "@/types";

const mockAttendanceReport: AttendanceReportSummary = {
  period: { startDate: "2026-08-01", endDate: "2026-08-31" },
  totalEmployees: 1,
  totalWorkingDays: 20,
  avgAttendanceRate: 95,
  totalPresentDays: 19,
  totalLeaveDays: 1,
  totalAbsentDays: 0,
  totalWorkHours: 152,
  items: [
    {
      employeeId: "emp-001",
      employeeName: "John Doe",
      employeeLoginId: "OIJODO20220001",
      department: "Engineering",
      totalDays: 20,
      presentDays: 19,
      halfDays: 0,
      leaveDays: 1,
      absentDays: 0,
      attendanceRate: 95,
      totalWorkHours: 152,
    },
  ],
};

const mockSalaryReport: SalaryReportSummary = {
  totalEmployees: 1,
  totalMonthlyWage: 50000,
  totalAnnualCtc: 600000,
  totalBasicSalary: 25000,
  totalHra: 12500,
  totalAllowances: 12500,
  totalPfDeductions: 3000,
  totalPtDeductions: 200,
  totalNetDisbursement: 46800,
  departmentBreakdown: [
    {
      department: "Engineering",
      employeeCount: 1,
      totalMonthlyWage: 50000,
      avgWage: 50000,
    },
  ],
  records: [
    {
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
    },
  ],
};

describe("Reports UI Components", () => {
  describe("AttendanceReportView", () => {
    it("renders attendance KPIs and records table", () => {
      render(<AttendanceReportView initialReport={mockAttendanceReport} />);
      expect(screen.getByText("Avg Attendance Rate")).toBeInTheDocument();
      expect(screen.getAllByText("95%").length).toBeGreaterThan(0);
      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("152h")).toBeInTheDocument();
    });
  });

  describe("SalaryReportView", () => {
    it("renders payroll KPIs and records table", () => {
      render(<SalaryReportView initialReport={mockSalaryReport} />);
      expect(screen.getByText("Monthly Total Payroll")).toBeInTheDocument();
      expect(screen.getAllByText("₹50,000").length).toBeGreaterThan(0);
      expect(screen.getByText("₹6,00,000")).toBeInTheDocument();
      expect(screen.getByText("John Doe")).toBeInTheDocument();
    });
  });

  describe("AnalyticsOverview", () => {
    it("renders workforce statistics and department metrics", () => {
      render(
        <AnalyticsOverview
          analytics={{
            departments: [
              {
                department: "Engineering",
                employeeCount: 5,
                attendanceRate: 94,
                totalMonthlyPayroll: 250000,
                leaveDaysCount: 3,
              },
            ],
            presenceOverview: {
              presentCount: 15,
              halfDayCount: 1,
              leaveCount: 2,
              absentCount: 0,
            },
            leaveDistribution: {
              paidCount: 2,
              sickCount: 1,
              unpaidCount: 0,
            },
            totalHeadcount: 5,
            overallAttendanceRate: 94,
          }}
        />
      );

      expect(screen.getByText("Total Active Workforce")).toBeInTheDocument();
      expect(screen.getByText("5 Staff")).toBeInTheDocument();
      expect(screen.getByText("Real-Time Attendance Distribution")).toBeInTheDocument();
      expect(screen.getByText("Leave Category Utilization")).toBeInTheDocument();
    });
  });

  describe("ReportTabs", () => {
    it("renders report category tabs", () => {
      render(
        <ReportTabs
          attendanceReport={mockAttendanceReport}
          salaryReport={mockSalaryReport}
        />
      );

      expect(screen.getByText("Attendance Reports")).toBeInTheDocument();
      expect(screen.getByText("Payroll Reports")).toBeInTheDocument();
    });
  });
});
