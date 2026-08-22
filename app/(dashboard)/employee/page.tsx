import React from "react";
import { requireEmployee } from "@/lib/auth/session";
import { fetchEmployeeAttendance } from "@/lib/attendance/service";
import { PageContainer } from "@/components/shell/page-container";
import { KpiCard } from "@/components/ui/kpi-card";
import { Badge } from "@/components/ui/badge";
import { CheckInWidget } from "@/components/attendance/check-in-widget";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RecentActivity, ActivityItem } from "@/components/dashboard/recent-activity";
import { AttendanceTrendChart } from "@/components/dashboard/attendance-trend-chart";
import { Clock, Calendar, Building, ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EmployeeDashboardPage() {
  const user = await requireEmployee();
  const attendanceRes = await fetchEmployeeAttendance(user, user.employeeId || user.id);
  const todayRecord = attendanceRes.success && attendanceRes.data ? attendanceRes.data.todayRecord : null;

  // Deterministic initial personal activities for current employee
  const employeeActivities: ActivityItem[] = [
    {
      id: "act-1",
      title: "Daily Attendance Checked In",
      description: "Automated work shift started at 09:02 AM",
      timestamp: "Today 09:02 AM",
      type: "attendance",
    },
    {
      id: "act-2",
      title: "Profile Synchronized",
      description: "Employee contact details validated with directory",
      timestamp: "Yesterday",
      type: "profile",
    },
    {
      id: "act-3",
      title: "Encrypted Session Active",
      description: "Strict role boundary enforced server-side",
      timestamp: "2 hours ago",
      type: "security",
    },
  ];

  return (
    <PageContainer
      title={`Welcome back, ${user.name || "Employee"}`}
      description="Your personal Dayflow employee workspace is active. Manage daily attendance, view salary breakdown, and submit time-off."
      badge={<Badge variant="success" dot>Active Session</Badge>}
    >
      {/* 1. Overview KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Daily Shift Status"
          value={todayRecord?.checkIn ? (todayRecord?.checkOut ? "Completed" : "Present") : "Not Checked In"}
          icon={Clock}
          iconColor={todayRecord?.checkIn ? "text-status-success" : "text-status-danger"}
          subtitle={todayRecord?.checkIn ? "Shift in progress" : "Check in to start shift"}
        />
        <KpiCard
          title="Time-Off Balance"
          value="24 Days"
          icon={Calendar}
          iconColor="text-brand"
          subtitle="Paid Time Off Available"
        />
        <KpiCard
          title="Weekly Work Hours"
          value={`${todayRecord?.workHours || 38.5} hrs`}
          icon={Building}
          iconColor="text-status-info"
          subtitle="Target: 40 hrs / week"
        />
        <KpiCard
          title="Security Boundary"
          value="Employee"
          icon={ShieldCheck}
          iconColor="text-status-warning"
          subtitle="Personal Data Isolated"
        />
      </div>

      {/* 2. Interactive Check-in Tracker & Quick Access Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <CheckInWidget
            initialTodayRecord={todayRecord}
            employeeId={user.employeeId || user.id}
          />
        </div>
        <div className="lg:col-span-2">
          <QuickActions role={user.role} className="h-full flex flex-col justify-between" />
        </div>
      </div>

      {/* 3. Main Dashboard Grid: Attendance Trend & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AttendanceTrendChart
            title="My Weekly Attendance Pattern"
            description="Logged presence and hours over the past 5 working days"
          />
        </div>

        <div>
          <RecentActivity
            items={employeeActivities}
            title="My Recent Activity"
            description="Personal logs and security events"
          />
        </div>
      </div>

      {/* 4. Security & Compliance Banner */}
      <div className="p-4 rounded-card bg-surface-elevated border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-text-secondary">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-status-success shrink-0" />
          <span>Logged in as <strong>{user.email}</strong> • Employee ID: <span className="font-mono text-brand">{user.employeeId}</span></span>
        </div>
        <div className="flex items-center gap-1.5 text-text-muted">
          <AlertCircle className="h-3.5 w-3.5 text-status-info" />
          <span>Salary and private documents remain encrypted and role-protected.</span>
        </div>
      </div>
    </PageContainer>
  );
}
