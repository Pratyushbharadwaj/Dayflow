"use client";

import * as React from "react";
import { Menu, Calendar as CalendarIcon } from "lucide-react";
import { AuthSessionUser } from "@/lib/auth/session";
import { GlobalSearch } from "./global-search";
import { NotificationMenu } from "./notification-menu";
import { UserMenu } from "./user-menu";

interface TopbarProps {
  user?: AuthSessionUser | null;
  onOpenMobileMenu?: () => void;
}

export function Topbar({ user, onOpenMobileMenu }: TopbarProps) {
  // Format current date nicely for header context
  const currentDateFormatted = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  return (
    <header className="h-16 border-b border-border bg-sidebar/80 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
      {/* Left: Mobile Menu Toggle & Global Search */}
      <div className="flex items-center gap-3 flex-1">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden h-9 w-9 rounded-input border border-border bg-surface-elevated flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        <GlobalSearch className="max-w-xs sm:max-w-sm md:max-w-md" />
      </div>

      {/* Right: Date Context, Notifications, User Profile Menu */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Date Context Badge */}
        <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-input bg-surface-elevated border border-border text-xs text-text-secondary">
          <CalendarIcon className="h-3.5 w-3.5 text-brand" />
          <span className="font-medium text-text-primary">{currentDateFormatted}</span>
        </div>

        {/* Notifications */}
        <NotificationMenu />

        {/* User Profile Avatar & Dropdown */}
        <UserMenu user={user} />
      </div>
    </header>
  );
}
