"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DayAttendanceStat {
  day: string;
  date: string;
  presentCount: number;
  leaveCount: number;
  absentCount: number;
  total: number;
}

interface AttendanceTrendChartProps {
  stats?: DayAttendanceStat[];
  title?: string;
  description?: string;
  className?: string;
}

const DEFAULT_WEEK_STATS: DayAttendanceStat[] = [
  { day: "Mon", date: "Aug 18", presentCount: 3, leaveCount: 0, absentCount: 0, total: 3 },
  { day: "Tue", date: "Aug 19", presentCount: 3, leaveCount: 0, absentCount: 0, total: 3 },
  { day: "Wed", date: "Aug 20", presentCount: 2, leaveCount: 1, absentCount: 0, total: 3 },
  { day: "Thu", date: "Aug 21", presentCount: 3, leaveCount: 0, absentCount: 0, total: 3 },
  { day: "Fri", date: "Aug 22", presentCount: 3, leaveCount: 0, absentCount: 0, total: 3 },
];

export function AttendanceTrendChart({
  stats = DEFAULT_WEEK_STATS,
  title = "Weekly Attendance Trend",
  description = "Attendance distribution over the past 5 working days",
  className,
}: AttendanceTrendChartProps) {
  const maxVal = Math.max(...stats.map((s) => s.total), 1);

  return (
    <Card className={cn("bg-surface border-border", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-brand" />
              <span>{title}</span>
            </CardTitle>
            <CardDescription className="text-xs">{description}</CardDescription>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-text-muted">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-status-success" /> Present
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-brand" /> On Leave
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-status-warning" /> Absent
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {stats.length === 0 ? (
          <div className="p-8 text-center text-xs text-text-muted">
            No attendance records available for this period.
          </div>
        ) : (
          <div className="space-y-4">
            {/* Chart Bars */}
            <div className="grid grid-cols-5 gap-2 sm:gap-4 h-36 items-end pt-4 px-2 border-b border-border/60">
              {stats.map((stat) => {
                const presentPct = Math.round((stat.presentCount / stat.total) * 100) || 0;
                const leavePct = Math.round((stat.leaveCount / stat.total) * 100) || 0;
                const barHeightPct = Math.round((stat.total / maxVal) * 100);

                return (
                  <div key={stat.day} className="flex flex-col items-center gap-2 group h-full justify-end">
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-surface-elevated border border-border text-[10px] p-1.5 rounded shadow-elevated text-center pointer-events-none whitespace-nowrap z-10">
                      <p className="font-semibold text-text-primary">{stat.date}</p>
                      <p className="text-status-success">{stat.presentCount} Present</p>
                      {stat.leaveCount > 0 && <p className="text-brand">{stat.leaveCount} Leave</p>}
                    </div>

                    {/* Stacked bar */}
                    <div
                      className="w-full max-w-[36px] rounded-t-md bg-surface-elevated overflow-hidden flex flex-col justify-end transition-all duration-300 group-hover:brightness-110"
                      style={{ height: `${barHeightPct}%` }}
                    >
                      {stat.leaveCount > 0 && (
                        <div
                          className="w-full bg-brand/80 transition-all"
                          style={{ height: `${leavePct}%` }}
                        />
                      )}
                      <div
                        className="w-full bg-status-success transition-all"
                        style={{ height: `${presentPct}%` }}
                      />
                    </div>

                    {/* Label */}
                    <span className="text-[11px] font-semibold text-text-primary group-hover:text-brand transition-colors">
                      {stat.day}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Bottom summary footer */}
            <div className="flex items-center justify-between text-xs text-text-muted pt-1">
              <span className="flex items-center gap-1 text-status-success">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>94% Average Presence Rate</span>
              </span>
              <span className="font-mono text-[11px]">Mon – Fri Regular Shift</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
