import * as React from "react";
import { AttendanceSummary } from "@/lib/repositories/attendance";
import { KpiCard } from "@/components/ui/kpi-card";
import { Calendar, CheckCircle2, Plane, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface AttendanceSummaryCardsProps {
  summary: AttendanceSummary;
  className?: string;
}

export function AttendanceSummaryCards({ summary, className }: AttendanceSummaryCardsProps) {
  return (
    <div className={cn("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4", className)}>
      <KpiCard
        title="Total Working Days"
        value={summary.totalWorkingDays}
        icon={Calendar}
        iconColor="text-brand"
        subtitle="Recorded scheduled shift days"
      />
      <KpiCard
        title="Days Present"
        value={summary.daysPresent + summary.daysHalfDay}
        icon={CheckCircle2}
        iconColor="text-status-success"
        subtitle={`${summary.daysHalfDay > 0 ? `${summary.daysHalfDay} half-days included` : "Full attendance shifts"}`}
      />
      <KpiCard
        title="Approved Leave Days"
        value={summary.daysLeave}
        icon={Plane}
        iconColor="text-status-info"
        subtitle="Paid time-off / sick leaves"
      />
      <KpiCard
        title="Attendance Rate"
        value={`${summary.attendanceRate}%`}
        icon={TrendingUp}
        iconColor="text-status-warning"
        trend={{
          value: `${summary.attendanceRate}%`,
          direction: summary.attendanceRate >= 90 ? "up" : "neutral",
          label: `${summary.totalWorkHours} total hours logged`,
        }}
      />
    </div>
  );
}
