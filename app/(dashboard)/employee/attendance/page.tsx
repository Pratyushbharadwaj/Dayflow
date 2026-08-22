import React from "react";
import { getCurrentUser } from "@/lib/auth/session";
import { fetchEmployeeAttendance } from "@/lib/attendance/service";
import { PageContainer } from "@/components/shell/page-container";
import { CheckInWidget } from "@/components/attendance/check-in-widget";
import { AttendanceViews } from "@/components/attendance/attendance-views";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ShieldAlert } from "lucide-react";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EmployeeAttendancePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }

  const result = await fetchEmployeeAttendance(user, user.employeeId || user.id);

  if (!result.success || !result.data) {
    return (
      <PageContainer
        title="My Attendance"
        description="Daily check in, check out, and attendance logs."
      >
        <EmptyState
          icon={ShieldAlert}
          title="Attendance Unavailable"
          description={result.error || "Could not load your attendance records."}
        />
      </PageContainer>
    );
  }

  const { records, todayRecord, summary } = result.data;

  return (
    <PageContainer
      title="My Attendance"
      description="Record daily check-in/out and review your presence, working hours, and shift history."
      badge={<Badge variant="success" dot>Shift Active</Badge>}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Interactive Check-in Widget */}
        <div className="lg:col-span-1">
          <CheckInWidget
            initialTodayRecord={todayRecord}
            employeeId={user.employeeId || user.id}
          />
        </div>

        {/* Right Column: Attendance Views (Weekly/Daily/History) */}
        <div className="lg:col-span-2 space-y-6">
          <AttendanceViews
            initialRecords={records}
            summary={summary}
            showEmployeeColumn={false}
          />
        </div>
      </div>
    </PageContainer>
  );
}
