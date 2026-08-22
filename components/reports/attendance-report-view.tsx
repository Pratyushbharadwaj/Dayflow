"use client";

import * as React from "react";
import { AttendanceReportSummary } from "@/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { KpiCard } from "@/components/ui/kpi-card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Download,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  Plane,
} from "lucide-react";
import { exportAttendanceReportToCsv } from "@/lib/reports/csv-export";

interface AttendanceReportViewProps {
  initialReport: AttendanceReportSummary;
  isEmployeeView?: boolean;
}

export function AttendanceReportView({
  initialReport,
  isEmployeeView = false,
}: AttendanceReportViewProps) {
  const [report] = React.useState<AttendanceReportSummary>(initialReport);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [departmentFilter, setDepartmentFilter] = React.useState("ALL");

  // Extract departments
  const departments = React.useMemo(() => {
    const set = new Set<string>();
    report.items.forEach((i) => set.add(i.department));
    return Array.from(set);
  }, [report]);

  // Filter items
  const filteredItems = React.useMemo(() => {
    return report.items.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.employeeName.toLowerCase().includes(q) ||
        item.employeeLoginId.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q);

      const matchesDept =
        departmentFilter === "ALL" || item.department === departmentFilter;

      return matchesSearch && matchesDept;
    });
  }, [report, searchQuery, departmentFilter]);

  const handleDownloadCsv = () => {
    const csvContent = exportAttendanceReportToCsv(report);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `dayflow-attendance-report-${report.period.startDate}-to-${report.period.endDate}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* 1. KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Avg Attendance Rate"
          value={`${report.avgAttendanceRate}%`}
          icon={CheckCircle2}
          iconColor="text-status-success"
          subtitle="Effective present proportion"
        />
        <KpiCard
          title="Total Logged Work Hours"
          value={`${report.totalWorkHours} hrs`}
          icon={Clock}
          iconColor="text-brand"
          subtitle="Cumulative shift hours logged"
        />
        <KpiCard
          title="Total Approved Leaves"
          value={`${report.totalLeaveDays} days`}
          icon={Plane}
          iconColor="text-status-warning"
          subtitle="Approved PTO, sick & unpaid"
        />
        <KpiCard
          title="Absent Days Recorded"
          value={`${report.totalAbsentDays} days`}
          icon={AlertCircle}
          iconColor="text-status-danger"
          subtitle="Unexcused missing logs"
        />
      </div>

      {/* 2. Controls & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-2 border-b border-border/40">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employee, ID..."
              className="pl-8 text-xs h-9"
            />
          </div>

          {!isEmployeeView && (
            <Select
              value={departmentFilter}
              onValueChange={setDepartmentFilter}
              className="w-40 text-xs"
              options={[
                { value: "ALL", label: "All Departments" },
                ...departments.map((d) => ({ value: d, label: d })),
              ]}
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadCsv}
            className="gap-1.5 text-xs font-semibold h-9"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* 3. Detailed Data Table */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No Attendance Data"
          description="No attendance records match the selected filter criteria."
        />
      ) : (
        <Card className="bg-surface border-border shadow-card overflow-hidden">
          <CardHeader className="pb-3 border-b border-border/40">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-brand" />
                  <span>Attendance Log Summary</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Aggregated from {report.period.startDate} to {report.period.endDate}
                </CardDescription>
              </div>
              <Badge variant="brand">{filteredItems.length} Records</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead className="text-center">Total Logs</TableHead>
                  <TableHead className="text-center">Present</TableHead>
                  <TableHead className="text-center">Half-Day</TableHead>
                  <TableHead className="text-center">Leave</TableHead>
                  <TableHead className="text-center">Absent</TableHead>
                  <TableHead className="text-center">Rate</TableHead>
                  <TableHead className="text-right">Total Work Hours</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.map((item) => (
                  <TableRow key={item.employeeId} className="hover:bg-surface-elevated/50">
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold text-xs text-text-primary">
                          {item.employeeName}
                        </span>
                        <span className="font-mono text-[10px] text-text-muted">
                          {item.employeeLoginId}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-text-secondary">
                      {item.department}
                    </TableCell>
                    <TableCell className="text-center font-mono text-xs text-text-primary">
                      {item.totalDays}
                    </TableCell>
                    <TableCell className="text-center font-mono text-xs text-status-success font-semibold">
                      {item.presentDays}
                    </TableCell>
                    <TableCell className="text-center font-mono text-xs text-status-warning">
                      {item.halfDays}
                    </TableCell>
                    <TableCell className="text-center font-mono text-xs text-status-info">
                      {item.leaveDays}
                    </TableCell>
                    <TableCell className="text-center font-mono text-xs text-status-danger">
                      {item.absentDays}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant={
                          item.attendanceRate >= 90
                            ? "success"
                            : item.attendanceRate >= 75
                            ? "warning"
                            : "danger"
                        }
                      >
                        {item.attendanceRate}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold text-text-primary">
                      {item.totalWorkHours}h
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
