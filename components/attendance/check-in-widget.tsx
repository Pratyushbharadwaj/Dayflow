"use client";

import * as React from "react";
import { AttendanceRecordWithEmployee } from "@/lib/repositories/attendance";
import { checkInAction, checkOutAction } from "@/lib/attendance/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, LogIn, LogOut, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckInWidgetProps {
  initialTodayRecord?: AttendanceRecordWithEmployee | null;
  employeeId?: string;
  onStatusChange?: (record: AttendanceRecordWithEmployee) => void;
  className?: string;
}

export function CheckInWidget({
  initialTodayRecord,
  employeeId,
  onStatusChange,
  className,
}: CheckInWidgetProps) {
  const [todayRecord, setTodayRecord] = React.useState<AttendanceRecordWithEmployee | null>(
    initialTodayRecord || null
  );
  const [currentTime, setCurrentTime] = React.useState<string>("");
  const [currentDate, setCurrentDate] = React.useState<string>("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  // Live digital clock
  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
      setCurrentDate(
        now.toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const isCheckedIn = Boolean(todayRecord?.checkIn);
  const isCheckedOut = Boolean(todayRecord?.checkOut);

  const formatTime = (isoString?: string) => {
    if (!isoString) return "--:--";
    return new Date(isoString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const handleCheckIn = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await checkInAction(employeeId);
      if (!res.success) {
        setErrorMessage(res.error || "Check-in failed.");
        return;
      }
      if (res.data) {
        setTodayRecord(res.data);
        onStatusChange?.(res.data);
      }
    } catch {
      setErrorMessage("An unexpected error occurred during check-in.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await checkOutAction(employeeId);
      if (!res.success) {
        setErrorMessage(res.error || "Check-out failed.");
        return;
      }
      if (res.data) {
        setTodayRecord(res.data);
        onStatusChange?.(res.data);
      }
    } catch {
      setErrorMessage("An unexpected error occurred during check-out.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className={cn("bg-surface border-border overflow-hidden shadow-card", className)}>
      <CardContent className="p-5 space-y-4">
        {/* Top: Header with Date & Status Dot */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-brand" />
            <span className="text-xs font-semibold text-text-secondary">Attendance Tracker</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "h-2.5 w-2.5 rounded-full ring-2 ring-background animate-pulse",
                !isCheckedIn
                  ? "bg-status-danger"
                  : isCheckedOut
                  ? "bg-status-info"
                  : "bg-status-success"
              )}
            />
            <span className="text-xs font-bold text-text-primary capitalize">
              {!isCheckedIn ? "Not Checked In" : isCheckedOut ? "Shift Completed" : "In Office"}
            </span>
          </div>
        </div>

        {/* Middle: Live Clock & Date */}
        <div className="text-center py-2 space-y-0.5">
          <div className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-text-primary">
            {currentTime || "--:--:--"}
          </div>
          <p className="text-xs text-text-muted">{currentDate || "Loading date..."}</p>
        </div>

        {/* Timestamps breakdown */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-input bg-surface-elevated border border-border space-y-0.5 text-center">
            <span className="text-[10px] text-text-muted font-medium uppercase">Check In</span>
            <p className="font-mono font-bold text-text-primary">
              {formatTime(todayRecord?.checkIn)}
            </p>
          </div>
          <div className="p-2.5 rounded-input bg-surface-elevated border border-border space-y-0.5 text-center">
            <span className="text-[10px] text-text-muted font-medium uppercase">Check Out</span>
            <p className="font-mono font-bold text-text-primary">
              {formatTime(todayRecord?.checkOut)}
            </p>
          </div>
        </div>

        {/* Error message feedback */}
        {errorMessage && (
          <div className="p-2.5 rounded-input bg-status-danger-bg border border-status-danger/30 text-xs text-status-danger flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Action Button: Check In / Check Out */}
        <div>
          {!isCheckedIn ? (
            <Button
              onClick={handleCheckIn}
              disabled={isLoading}
              className="w-full bg-status-success hover:bg-status-success/90 text-white font-bold h-11 gap-2 shadow-subtle"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              <span>Check In</span>
            </Button>
          ) : !isCheckedOut ? (
            <Button
              onClick={handleCheckOut}
              disabled={isLoading}
              variant="danger"
              className="w-full font-bold h-11 gap-2 shadow-subtle"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              <span>Check Out</span>
            </Button>
          ) : (
            <div className="p-3 rounded-input bg-status-success-bg border border-status-success/30 text-center text-xs text-status-success font-semibold flex items-center justify-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span>Shift Logged ({todayRecord?.workHours || 0} hrs)</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
