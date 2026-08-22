"use client";

import * as React from "react";
import { DepartmentAnalytics } from "@/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { KpiCard } from "@/components/ui/kpi-card";
import {
  Users,
  CheckCircle2,
  Banknote,
  Plane,
  Building2,
  PieChart,
  HeartPulse,
} from "lucide-react";

interface AnalyticsOverviewProps {
  analytics: {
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
  };
}

export function AnalyticsOverview({ analytics }: AnalyticsOverviewProps) {
  const formatCurrency = (val: number) => `₹${val.toLocaleString("en-IN")}`;

  const totalMonthlyPayroll = analytics.departments.reduce(
    (sum, d) => sum + d.totalMonthlyPayroll,
    0
  );

  const totalLeaves =
    analytics.leaveDistribution.paidCount +
    analytics.leaveDistribution.sickCount +
    analytics.leaveDistribution.unpaidCount;

  return (
    <div className="space-y-6">
      {/* 1. Top Analytics KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Active Workforce"
          value={`${analytics.totalHeadcount} Staff`}
          icon={Users}
          iconColor="text-brand"
          subtitle="Registered employee profiles"
        />
        <KpiCard
          title="Company Attendance Rate"
          value={`${analytics.overallAttendanceRate}%`}
          icon={CheckCircle2}
          iconColor="text-status-success"
          subtitle="Organization presence health"
        />
        <KpiCard
          title="Total Monthly Payroll"
          value={formatCurrency(totalMonthlyPayroll)}
          icon={Banknote}
          iconColor="text-status-info"
          subtitle="Fixed wage commitment"
        />
        <KpiCard
          title="Total Approved Leaves"
          value={`${totalLeaves} Requests`}
          icon={Plane}
          iconColor="text-status-warning"
          subtitle="Combined PTO, sick & unpaid"
        />
      </div>

      {/* 2. Side-by-side Health & Distribution Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Presence Overview */}
        <Card className="bg-surface border-border shadow-card">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-status-success" />
              <span>Real-Time Attendance Distribution</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Log state breakdown across all attendance records
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-input bg-surface-elevated border border-border text-center">
                <span className="text-[11px] text-text-muted">Present</span>
                <p className="font-mono text-lg font-bold text-status-success">
                  {analytics.presenceOverview.presentCount}
                </p>
              </div>
              <div className="p-3 rounded-input bg-surface-elevated border border-border text-center">
                <span className="text-[11px] text-text-muted">Half-Day</span>
                <p className="font-mono text-lg font-bold text-status-warning">
                  {analytics.presenceOverview.halfDayCount}
                </p>
              </div>
              <div className="p-3 rounded-input bg-surface-elevated border border-border text-center">
                <span className="text-[11px] text-text-muted">On Leave</span>
                <p className="font-mono text-lg font-bold text-status-info">
                  {analytics.presenceOverview.leaveCount}
                </p>
              </div>
              <div className="p-3 rounded-input bg-surface-elevated border border-border text-center">
                <span className="text-[11px] text-text-muted">Absent</span>
                <p className="font-mono text-lg font-bold text-status-danger">
                  {analytics.presenceOverview.absentCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Leave Distribution */}
        <Card className="bg-surface border-border shadow-card">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <PieChart className="h-4 w-4 text-brand" />
              <span>Leave Category Utilization</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Breakdown of approved time-off requests by type
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-input bg-surface-elevated border border-border text-center">
                <span className="text-[11px] text-text-muted">Paid Time Off</span>
                <p className="font-mono text-lg font-bold text-brand">
                  {analytics.leaveDistribution.paidCount}
                </p>
              </div>
              <div className="p-3 rounded-input bg-surface-elevated border border-border text-center">
                <span className="text-[11px] text-text-muted">Sick Leave</span>
                <p className="font-mono text-lg font-bold text-status-warning">
                  {analytics.leaveDistribution.sickCount}
                </p>
              </div>
              <div className="p-3 rounded-input bg-surface-elevated border border-border text-center">
                <span className="text-[11px] text-text-muted">Unpaid Leave</span>
                <p className="font-mono text-lg font-bold text-text-secondary">
                  {analytics.leaveDistribution.unpaidCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Department Analytics Table */}
      <Card className="bg-surface border-border shadow-card overflow-hidden">
        <CardHeader className="pb-3 border-b border-border/40">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Building2 className="h-4 w-4 text-brand" />
                <span>Department Performance & Payroll Summary</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Staff count, attendance rates, and compensation by department
              </CardDescription>
            </div>
            <Badge variant="brand">{analytics.departments.length} Departments</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Department</TableHead>
                <TableHead className="text-center">Headcount</TableHead>
                <TableHead className="text-center">Attendance Health</TableHead>
                <TableHead className="text-center">Approved Leaves</TableHead>
                <TableHead className="text-right">Monthly Payroll</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {analytics.departments.map((dept) => (
                <TableRow key={dept.department} className="hover:bg-surface-elevated/50">
                  <TableCell className="font-bold text-xs text-text-primary flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-text-muted" />
                    <span>{dept.department}</span>
                  </TableCell>
                  <TableCell className="text-center font-mono text-xs text-text-primary">
                    {dept.employeeCount}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant={
                        dept.attendanceRate >= 90
                          ? "success"
                          : dept.attendanceRate >= 75
                          ? "warning"
                          : "danger"
                      }
                    >
                      {dept.attendanceRate}%
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center font-mono text-xs text-text-secondary">
                    {dept.leaveDaysCount} days
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs font-bold text-text-primary">
                    {formatCurrency(dept.totalMonthlyPayroll)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
