"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Employee, AttendanceStatus } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Plane, ArrowRight, Building, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmployeeCardProps {
  employee: Employee;
  status?: AttendanceStatus;
  onView?: (employee: Employee) => void;
  href?: string;
  className?: string;
}

export function EmployeeCard({
  employee,
  status = "present",
  onView,
  href,
  className,
}: EmployeeCardProps) {
  // Status definitions matching PRD Section 6.3 & Design Section 11
  const statusConfig = {
    present: {
      label: "Present",
      description: "In Office",
      dotClass: "bg-status-success",
      badgeClass: "text-status-success bg-status-success-bg border-status-success/30",
      icon: null,
    },
    leave: {
      label: "On Leave",
      description: "Approved Time Off",
      dotClass: "bg-brand",
      badgeClass: "text-brand bg-brand/10 border-brand/20",
      icon: Plane,
    },
    absent: {
      label: "Absent",
      description: "No Attendance Record",
      dotClass: "bg-status-warning",
      badgeClass: "text-status-warning bg-status-warning-bg border-status-warning/30",
      icon: null,
    },
    half_day: {
      label: "Half Day",
      description: "4 Hours Logged",
      dotClass: "bg-status-info",
      badgeClass: "text-status-info bg-status-info-bg border-status-info/30",
      icon: null,
    },
    "half-day": {
      label: "Half Day",
      description: "4 Hours Logged",
      dotClass: "bg-status-info",
      badgeClass: "text-status-info bg-status-info-bg border-status-info/30",
      icon: null,
    },
  }[status] || {
    label: "Present",
    description: "In Office",
    dotClass: "bg-status-success",
    badgeClass: "text-status-success bg-status-success-bg border-status-success/30",
    icon: null,
  };

  const StatusIcon = statusConfig.icon;

  const content = (
    <Card
      className={cn(
        "group relative overflow-hidden transition-all duration-200 hover:border-brand/50 hover:shadow-card bg-surface",
        className
      )}
    >
      <CardContent className="p-4 space-y-3">
        {/* Top: Avatar, Name, and Status indicator */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 rounded-full border border-border bg-surface-elevated flex items-center justify-center text-brand font-semibold text-sm shrink-0 overflow-hidden">
              {employee.profilePictureUrl ? (
                <Image
                  src={employee.profilePictureUrl}
                  alt={employee.name}
                  fill
                  sizes="40px"
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <span>{employee.name.charAt(0).toUpperCase()}</span>
              )}
            </div>

            <div className="space-y-0.5">
              <h3 className="text-xs font-bold text-text-primary group-hover:text-brand transition-colors truncate max-w-[140px] sm:max-w-[180px]">
                {employee.name}
              </h3>
              <p className="font-mono text-[10px] text-text-muted font-medium">
                {employee.loginId}
              </p>
            </div>
          </div>

          {/* Status Indicator Icon / Dot */}
          <div
            className="flex items-center gap-1.5"
            title={`${statusConfig.label} — ${statusConfig.description}`}
            aria-label={`Attendance status: ${statusConfig.label}`}
          >
            {StatusIcon ? (
              <StatusIcon className="h-3.5 w-3.5 text-brand" />
            ) : (
              <span className={cn("h-2 w-2 rounded-full ring-2 ring-background", statusConfig.dotClass)} />
            )}
          </div>
        </div>

        {/* Middle: Department & Job Position */}
        <div className="space-y-1 text-[11px] text-text-secondary pt-1 border-t border-border/40">
          <div className="flex items-center gap-1.5 truncate">
            <Briefcase className="h-3 w-3 text-text-muted shrink-0" />
            <span className="truncate font-medium text-text-primary">{employee.jobPosition || "Employee"}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate text-text-muted">
            <Building className="h-3 w-3 shrink-0" />
            <span className="truncate">{employee.department || "Unassigned"}</span>
          </div>
        </div>

        {/* Bottom: Status text badge & View Action */}
        <div className="flex items-center justify-between pt-2 border-t border-border/40">
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2 py-0.5 rounded-badge text-[10px] font-semibold border",
              statusConfig.badgeClass
            )}
          >
            {StatusIcon ? (
              <StatusIcon className="h-2.5 w-2.5" />
            ) : (
              <span className={cn("h-1.5 w-1.5 rounded-full", statusConfig.dotClass)} />
            )}
            <span>{statusConfig.label}</span>
          </span>

          <div className="flex items-center text-[11px] font-medium text-brand group-hover:translate-x-0.5 transition-transform gap-1">
            <span>View</span>
            <ArrowRight className="h-3 w-3" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-card">
        {content}
      </Link>
    );
  }

  if (onView) {
    return (
      <button
        type="button"
        onClick={() => onView(employee)}
        className="w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-card"
      >
        {content}
      </button>
    );
  }

  return content;
}
