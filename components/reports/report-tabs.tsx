"use client";

import * as React from "react";
import { AttendanceReportSummary, SalaryReportSummary, DepartmentAnalytics } from "@/types";
import { AttendanceReportView } from "./attendance-report-view";
import { SalaryReportView } from "./salary-report-view";
import { AnalyticsOverview } from "./analytics-overview";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Calendar, Banknote, BarChart3 } from "lucide-react";

interface ReportTabsProps {
  attendanceReport?: AttendanceReportSummary | null;
  salaryReport?: SalaryReportSummary | null;
  analytics?: {
    departments: DepartmentAnalytics[];
    presenceOverview: {
      presentCount: number;
      halfDayCount: number;
      leaveCount: number;
      absentCount: number;
    };
    leaveDistribution: {
      paidCount: number;
      sickCount: number;
      unpaidCount: number;
    };
    totalHeadcount: number;
    overallAttendanceRate: number;
  } | null;
  isEmployeeView?: boolean;
}

export function ReportTabs({
  attendanceReport,
  salaryReport,
  analytics,
  isEmployeeView = false,
}: ReportTabsProps) {
  const [activeTab, setActiveTab] = React.useState<string>("attendance");

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full sm:w-auto grid-cols-2 sm:inline-flex">
          <TabsTrigger value="attendance" className="gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            <span>Attendance Reports</span>
          </TabsTrigger>
          {salaryReport && (
            <TabsTrigger value="salary" className="gap-1.5">
              <Banknote className="h-3.5 w-3.5" />
              <span>{isEmployeeView ? "Compensation Statement" : "Payroll Reports"}</span>
            </TabsTrigger>
          )}
          {!isEmployeeView && analytics && (
            <TabsTrigger value="analytics" className="gap-1.5">
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Workforce Analytics</span>
            </TabsTrigger>
          )}
        </TabsList>

        {/* 1. Attendance Tab */}
        {attendanceReport && (
          <TabsContent value="attendance" className="pt-4">
            <AttendanceReportView
              initialReport={attendanceReport}
              isEmployeeView={isEmployeeView}
            />
          </TabsContent>
        )}

        {/* 2. Salary Tab */}
        {salaryReport && (
          <TabsContent value="salary" className="pt-4">
            <SalaryReportView
              initialReport={salaryReport}
              isEmployeeView={isEmployeeView}
            />
          </TabsContent>
        )}

        {/* 3. Analytics Tab */}
        {!isEmployeeView && analytics && (
          <TabsContent value="analytics" className="pt-4">
            <AnalyticsOverview analytics={analytics} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
