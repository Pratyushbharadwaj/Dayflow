"use client";

import * as React from "react";
import { Bell, CheckCheck, Clock, ShieldAlert, AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppNotification } from "@/types";
import {
  fetchNotificationsAction,
  markNotificationReadAction,
  markAllNotificationsReadAction,
} from "@/lib/notification/actions";
import Link from "next/link";

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-default-1",
    userId: "system",
    title: "Attendance Check-in",
    description: "Your daily check-in is pending for today.",
    type: "info",
    read: false,
    category: "attendance",
    actionUrl: "/dashboard/employee/attendance",
    createdAt: new Date().toISOString(),
  },
  {
    id: "notif-default-2",
    userId: "system",
    title: "System Update",
    description: "Dayflow HRMS active and operational.",
    type: "success",
    read: true,
    category: "system",
    createdAt: new Date().toISOString(),
  },
];

interface NotificationMenuProps {
  initialNotifications?: AppNotification[];
}

export function NotificationMenu({ initialNotifications }: NotificationMenuProps) {
  const [open, setOpen] = React.useState(false);
  const [notifications, setNotifications] = React.useState<AppNotification[]>(
    initialNotifications || DEFAULT_NOTIFICATIONS
  );
  const [isLoading, setIsLoading] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  const loadNotifications = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetchNotificationsAction();
      if (res.success && res.data && res.data.length > 0) {
        setNotifications(res.data);
      }
    } catch {
      // Keep existing
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      loadNotifications();
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open, loadNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await markAllNotificationsReadAction();
  };

  const handleNotificationClick = async (notif: AppNotification) => {
    if (!notif.read) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
      );
      await markNotificationReadAction(notif.id);
    }
    setOpen(false);
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const diffMs = Date.now() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      if (diffMins < 1) return "just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      return date.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
    } catch {
      return "recently";
    }
  };

  const getIcon = (type: AppNotification["type"]) => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="h-3.5 w-3.5 text-status-success shrink-0" />;
      case "warning":
        return <AlertCircle className="h-3.5 w-3.5 text-status-warning shrink-0" />;
      case "error":
        return <AlertCircle className="h-3.5 w-3.5 text-status-danger shrink-0" />;
      default:
        return <Info className="h-3.5 w-3.5 text-brand shrink-0" />;
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative h-9 w-9 rounded-input border border-border bg-surface-elevated flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-brand text-[10px] font-bold text-white flex items-center justify-center border-2 border-background animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Notifications list"
          className="absolute right-0 mt-2 w-80 sm:w-96 rounded-card border border-border bg-surface p-2 shadow-elevated z-50 animate-in fade-in-0 zoom-in-95 duration-150 text-left"
        >
          <div className="flex items-center justify-between px-3 py-2 border-b border-border/80">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-text-primary">Notifications</span>
              {unreadCount > 0 && (
                <span className="text-[10px] bg-brand/20 text-brand px-1.5 py-0.5 rounded-full font-bold">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-[11px] text-brand hover:text-brand-hover flex items-center gap-1 font-medium"
              >
                <CheckCheck className="h-3 w-3" />
                Mark all read
              </button>
            )}
          </div>

          <div className="py-1 max-h-80 overflow-y-auto divide-y divide-border/40">
            {isLoading && notifications.length === 0 ? (
              <div className="p-4 text-center text-xs text-text-muted">Loading alerts...</div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-text-muted space-y-1">
                <Bell className="h-6 w-6 text-text-muted/40 mx-auto" />
                <p>No notifications right now</p>
              </div>
            ) : (
              notifications.map((item) => {
                const Content = (
                  <div
                    onClick={() => handleNotificationClick(item)}
                    className={cn(
                      "p-3 text-xs transition-colors rounded-md hover:bg-surface-elevated cursor-pointer block",
                      !item.read && "bg-brand/5 border-l-2 border-brand"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {getIcon(item.type)}
                        <span className="font-semibold text-text-primary">
                          {item.title}
                        </span>
                      </div>
                      <span className="text-[10px] text-text-muted flex items-center gap-0.5 shrink-0">
                        <Clock className="h-2.5 w-2.5" />
                        {formatTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="text-text-secondary mt-1 text-[11px] leading-relaxed pl-5">
                      {item.description}
                    </p>
                  </div>
                );

                return item.actionUrl ? (
                  <Link key={item.id} href={item.actionUrl} className="block">
                    {Content}
                  </Link>
                ) : (
                  <div key={item.id}>{Content}</div>
                );
              })
            )}
          </div>

          <div className="border-t border-border/80 pt-2 px-2 text-center">
            <span className="text-[10px] text-text-muted flex items-center justify-center gap-1">
              <ShieldAlert className="h-3 w-3 text-status-success" />
              Dayflow Live Notification Center
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
