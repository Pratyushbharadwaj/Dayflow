"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Layers,
  LayoutDashboard,
  Users,
  Clock,
  Calendar,
  Banknote,
  User,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  BarChart3,
} from "lucide-react";
import { signOutAction } from "@/lib/auth/actions";
import { AuthSessionUser } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

interface SidebarProps {
  user?: AuthSessionUser | null;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onItemClick?: () => void;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
  badge?: string;
}

export function Sidebar({
  user,
  collapsed = false,
  onToggleCollapse,
  onItemClick,
}: SidebarProps) {
  const pathname = usePathname();
  const isAdminOrHr = user?.role === "admin" || user?.role === "hr";

  const profileHref = isAdminOrHr
    ? `/dashboard/admin/employees/${user?.employeeId || user?.id || "adm-001"}`
    : "/dashboard/employee/profile";

  const navItems: NavItem[] = [
    {
      label: "Dashboard",
      href: isAdminOrHr ? "/dashboard/admin" : "/dashboard/employee",
      icon: LayoutDashboard,
    },
    ...(isAdminOrHr
      ? [
          {
            label: "Employees",
            href: "/dashboard/admin/employees",
            icon: Users,
            adminOnly: true,
          },
        ]
      : []),
    {
      label: "Attendance",
      href: isAdminOrHr ? "/dashboard/admin/attendance" : "/dashboard/employee/attendance",
      icon: Clock,
    },
    {
      label: "Time Off",
      href: isAdminOrHr ? "/dashboard/admin/time-off" : "/dashboard/employee/time-off",
      icon: Calendar,
      badge: "Pending",
    },
    {
      label: isAdminOrHr ? "Payroll" : "Salary View",
      href: isAdminOrHr ? "/dashboard/admin/payroll" : "/dashboard/employee/payroll",
      icon: Banknote,
    },
    {
      label: "Reports",
      href: isAdminOrHr ? "/dashboard/admin/reports" : "/dashboard/employee/reports",
      icon: BarChart3,
    },
    {
      label: "My Profile",
      href: profileHref,
      icon: User,
    },
    {
      label: "Settings",
      href: isAdminOrHr ? "/dashboard/admin" : "/dashboard/employee",
      icon: Settings,
    },
  ];

  return (
    <aside
      className={cn(
        "flex flex-col bg-sidebar border-r border-border h-full transition-all duration-200 select-none z-30",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border/80">
        <Link
          href="/"
          onClick={onItemClick}
          className="flex items-center gap-2.5 overflow-hidden group"
        >
          <div className="h-9 w-9 rounded-card bg-brand flex items-center justify-center text-white shrink-0 shadow-subtle group-hover:bg-brand-hover transition-colors">
            <Layers className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-text-primary">
                Dayflow
              </span>
              <span className="text-[10px] text-text-muted">HRMS</span>
            </div>
          )}
        </Link>

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:flex h-7 w-7 rounded-input text-text-muted hover:text-text-primary hover:bg-surface-elevated items-center justify-center transition-colors"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard/admin" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={onItemClick}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-input text-xs font-medium transition-all group relative",
                isActive
                  ? "bg-brand/10 text-brand font-semibold shadow-subtle"
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-elevated/60"
              )}
              title={collapsed ? item.label : undefined}
            >
              {isActive && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-brand" />
              )}
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive ? "text-brand" : "text-text-muted group-hover:text-text-primary"
                )}
              />
              {!collapsed && (
                <div className="flex-1 flex items-center justify-between truncate">
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded-badge text-[9px] font-semibold bg-brand/15 text-brand border border-brand/20">
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Role & Footer Status */}
      <div className="p-3 border-t border-border/80">
        {!collapsed ? (
          <div className="rounded-input border border-border bg-surface p-2.5 flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 truncate">
              <ShieldCheck className="h-4 w-4 text-status-success shrink-0" />
              <div className="flex flex-col truncate">
                <span className="text-[11px] font-semibold text-text-primary truncate">
                  {user?.role === "admin" ? "Admin Mode" : user?.role === "hr" ? "HR Portal" : "Employee Portal"}
                </span>
                <span className="text-[9px] text-text-muted truncate font-mono">
                  {user?.employeeId || "Session Active"}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center mb-2" title={user?.role || "Session"}>
            <ShieldCheck className="h-4 w-4 text-status-success" />
          </div>
        )}

        <form action={signOutAction}>
          <button
            type="submit"
            className={cn(
              "w-full flex items-center gap-2.5 px-3 py-2 rounded-input text-xs text-status-danger hover:bg-status-danger-bg transition-colors font-medium text-left",
              collapsed && "justify-center px-0"
            )}
            title="Log Out"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Log Out</span>}
          </button>
        </form>
      </div>
    </aside>
  );
}
