import * as React from "react";
import Link from "next/link";
import { UserRole } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  User,
  Clock,
  Calendar,
  Banknote,
  Users,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface QuickActionsProps {
  role: UserRole;
  className?: string;
}

export function QuickActions({ role, className }: QuickActionsProps) {
  const isAdminOrHr = role === "admin" || role === "hr";

  const employeeActions = [
    {
      title: "My Profile",
      description: "Personal records & contacts",
      href: "/dashboard/employee/profile",
      icon: User,
      color: "text-brand",
      bg: "bg-brand/10",
    },
    {
      title: "Daily Attendance",
      description: "Log check in / check out",
      href: "/dashboard/employee/attendance",
      icon: Clock,
      color: "text-status-success",
      bg: "bg-status-success-bg",
    },
    {
      title: "Request Time-Off",
      description: "PTO, sick leave & remarks",
      href: "/dashboard/employee/time-off",
      icon: Calendar,
      color: "text-status-warning",
      bg: "bg-status-warning-bg",
    },
    {
      title: "Salary Breakdown",
      description: "Monthly earnings & deductions",
      href: "/dashboard/employee/payroll",
      icon: Banknote,
      color: "text-status-info",
      bg: "bg-status-info-bg",
    },
  ];

  const adminActions = [
    {
      title: "Workforce Directory",
      description: "Manage employee profiles",
      href: "/dashboard/admin/employees",
      icon: Users,
      color: "text-brand",
      bg: "bg-brand/10",
    },
    {
      title: "Attendance Monitor",
      description: "Real-time presence & logs",
      href: "/dashboard/admin/attendance",
      icon: Clock,
      color: "text-status-success",
      bg: "bg-status-success-bg",
    },
    {
      title: "Leave Approvals",
      description: "Review pending time-off",
      href: "/dashboard/admin/time-off",
      icon: Calendar,
      color: "text-status-warning",
      bg: "bg-status-warning-bg",
    },
    {
      title: "Salary Configuration",
      description: "Wage models & statutory PF/PT",
      href: "/dashboard/admin/payroll",
      icon: Banknote,
      color: "text-status-info",
      bg: "bg-status-info-bg",
    },
  ];

  const actions = isAdminOrHr ? adminActions : employeeActions;

  return (
    <Card className={cn("bg-surface border-border", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-brand" />
          <span>Quick Access Shortcuts</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <Link
              key={act.title}
              href={act.href}
              className="group p-3.5 rounded-input border border-border bg-surface-elevated hover:bg-surface-hover hover:border-brand/40 transition-all flex items-start justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className={cn("h-7 w-7 rounded-md flex items-center justify-center shrink-0", act.bg, act.color)}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-bold text-text-primary group-hover:text-brand transition-colors">
                    {act.title}
                  </span>
                </div>
                <p className="text-[11px] text-text-muted leading-tight pl-9">
                  {act.description}
                </p>
              </div>

              <ArrowUpRight className="h-3.5 w-3.5 text-text-muted group-hover:text-brand group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-0.5" />
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
