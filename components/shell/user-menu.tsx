"use client";

import * as React from "react";
import Link from "next/link";
import { User, LogOut, Settings, ChevronDown } from "lucide-react";
import { signOutAction } from "@/lib/auth/actions";
import { AuthSessionUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";

interface UserMenuProps {
  user?: AuthSessionUser | null;
}

export function UserMenu({ user }: UserMenuProps) {
  const [open, setOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const userName = user?.name || user?.email?.split("@")[0] || "User";
  const userRole = user?.role || "employee";
  const profileUrl =
    userRole === "admin" || userRole === "hr"
      ? `/dashboard/admin/employees/${user?.employeeId || user?.id || "adm-001"}`
      : "/dashboard/employee/profile";

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2.5 p-1 rounded-input border border-border bg-surface-elevated hover:bg-surface-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand text-left"
        aria-label="User account menu"
        aria-expanded={open}
      >
        <div className="h-7 w-7 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center text-brand font-semibold text-xs">
          {userName.charAt(0).toUpperCase()}
        </div>
        <div className="hidden md:flex flex-col pr-1 text-left">
          <span className="text-xs font-semibold text-text-primary leading-tight truncate max-w-[120px]">
            {userName}
          </span>
          <span className="text-[10px] text-text-muted capitalize">
            {userRole === "admin" ? "Admin" : userRole === "hr" ? "HR Officer" : "Employee"}
          </span>
        </div>
        <ChevronDown className="h-3.5 w-3.5 text-text-muted hidden md:block" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="User navigation"
          className="absolute right-0 mt-2 w-56 rounded-card border border-border bg-surface p-1.5 shadow-elevated z-50 animate-in fade-in-0 zoom-in-95 duration-150 text-left"
        >
          {/* User Info Header */}
          <div className="px-3 py-2 border-b border-border/80 mb-1">
            <p className="text-xs font-semibold text-text-primary truncate">{userName}</p>
            <p className="text-[11px] text-text-muted truncate">{user?.email}</p>
            <div className="mt-1.5">
              <Badge variant={userRole === "admin" || userRole === "hr" ? "brand" : "default"} dot>
                {userRole === "admin" ? "Admin" : userRole === "hr" ? "HR Officer" : "Employee"}
              </Badge>
            </div>
          </div>

          {/* Links */}
          <Link
            href={profileUrl}
            onClick={() => setOpen(false)}
            role="menuitem"
            className="flex items-center gap-2 px-3 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-elevated rounded-md transition-colors"
          >
            <User className="h-3.5 w-3.5 text-brand" />
            <span>My Profile</span>
          </Link>

          <Link
            href={profileUrl}
            onClick={() => setOpen(false)}
            role="menuitem"
            className="flex items-center gap-2 px-3 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-elevated rounded-md transition-colors"
          >
            <Settings className="h-3.5 w-3.5 text-text-muted" />
            <span>Settings</span>
          </Link>

          <div className="border-t border-border/80 my-1" />

          {/* Logout Action */}
          <form action={signOutAction}>
            <button
              type="submit"
              role="menuitem"
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-status-danger hover:bg-status-danger-bg rounded-md transition-colors text-left"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log Out</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
