import * as React from "react";
import { AttendanceRecordWithEmployee } from "@/lib/repositories/attendance";
import { AttendanceStatus } from "@/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { Plane, Calendar, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface AttendanceTableProps {
  records: AttendanceRecordWithEmployee[];
  showEmployeeColumn?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function AttendanceStatusBadge({ status }: { status: AttendanceStatus }) {
  const config = {
    present: {
      label: "Present",
      className: "text-status-success bg-status-success-bg border-status-success/30",
      dotClass: "bg-status-success",
      icon: null,
    },
    leave: {
      label: "On Leave",
      className: "text-brand bg-brand/10 border-brand/20",
      dotClass: "bg-brand",
      icon: Plane,
    },
    absent: {
      label: "Absent",
      className: "text-status-warning bg-status-warning-bg border-status-warning/30",
      dotClass: "bg-status-warning",
      icon: null,
    },
    half_day: {
      label: "Half Day",
      className: "text-status-info bg-status-info-bg border-status-info/30",
      dotClass: "bg-status-info",
      icon: null,
    },
    "half-day": {
      label: "Half Day",
      className: "text-status-info bg-status-info-bg border-status-info/30",
      dotClass: "bg-status-info",
      icon: null,
    },
  }[status] || {
    label: "Present",
    className: "text-status-success bg-status-success-bg border-status-success/30",
    dotClass: "bg-status-success",
    icon: null,
  };

  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-badge text-[11px] font-semibold border",
        config.className
      )}
    >
      {Icon ? (
        <Icon className="h-3 w-3" />
      ) : (
        <span className={cn("h-1.5 w-1.5 rounded-full", config.dotClass)} />
      )}
      <span>{config.label}</span>
    </span>
  );
}

export function AttendanceTable({
  records,
  showEmployeeColumn = false,
  emptyTitle = "No Attendance Records",
  emptyDescription = "No attendance logs found matching the active criteria.",
}: AttendanceTableProps) {
  const formatTime = (isoString?: string) => {
    if (!isoString) return "--:--";
    return new Date(isoString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDay = (dateStr: string) => {
    return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" });
  };

  if (records.length === 0) {
    return (
      <EmptyState
        icon={Calendar}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="rounded-card border border-border bg-surface overflow-hidden shadow-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Day</TableHead>
            {showEmployeeColumn && <TableHead>Employee</TableHead>}
            <TableHead>Check In</TableHead>
            <TableHead>Check Out</TableHead>
            <TableHead>Work Hours</TableHead>
            <TableHead>Extra Hours</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((rec) => (
            <TableRow key={rec.id} className="hover:bg-surface-elevated/50 transition-colors">
              {/* Date */}
              <TableCell className="font-mono text-xs font-semibold text-text-primary">
                {rec.date}
              </TableCell>

              {/* Day */}
              <TableCell className="text-xs text-text-secondary font-medium">
                {formatDay(rec.date)}
              </TableCell>

              {/* Employee (when visible) */}
              {showEmployeeColumn && (
                <TableCell>
                  <div className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-brand" />
                    <div className="flex flex-col">
                      <span className="font-semibold text-xs text-text-primary">
                        {rec.employeeName || "Employee"}
                      </span>
                      <span className="text-[10px] font-mono text-text-muted">
                        {rec.employeeLoginId}
                      </span>
                    </div>
                  </div>
                </TableCell>
              )}

              {/* Check In */}
              <TableCell className="font-mono text-xs text-text-primary">
                {formatTime(rec.checkIn)}
              </TableCell>

              {/* Check Out */}
              <TableCell className="font-mono text-xs text-text-primary">
                {formatTime(rec.checkOut)}
              </TableCell>

              {/* Work Hours */}
              <TableCell className="font-mono text-xs font-semibold text-text-primary">
                {rec.workHours ? `${rec.workHours} hrs` : "--"}
              </TableCell>

              {/* Extra Hours */}
              <TableCell className="font-mono text-xs text-text-muted">
                {rec.extraHours ? `${rec.extraHours} hrs` : "0 hrs"}
              </TableCell>

              {/* Status Badge */}
              <TableCell className="text-right">
                <AttendanceStatusBadge status={rec.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
