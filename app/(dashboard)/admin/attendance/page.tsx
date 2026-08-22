import React from "react";
import { requireAdminOrHr } from "@/lib/auth/session";
import { fetchAdminAttendanceOverview } from "@/lib/attendance/service";
import { getAllEmployees } from "@/lib/repositories/employee";
import { PageContainer } from "@/components/shell/page-container";
import { AttendanceViews } from "@/components/attendance/attendance-views";
import { EmployeeSwitcher } from "@/components/employees/employee-switcher";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ShieldAlert } from "lucide-react";
import { AttendanceStatus } from "@/types";

export const dynamic = "force-dynamic";

interface AdminAttendancePageProps {
  searchParams: Promise<{ employeeId?: string; status?: string; date?: string }>;
}

export default async function AdminAttendancePage({ searchParams }: AdminAttendancePageProps) {
  const adminUser = await requireAdminOrHr();
  const { employeeId, status, date } = await searchParams;

  const [attendanceRes, employees] = await Promise.all([
    fetchAdminAttendanceOverview(adminUser, {
      employeeId,
      status: (status as AttendanceStatus) || undefined,
      date,
    }),
    getAllEmployees(),
  ]);

  if (!attendanceRes.success || !attendanceRes.data) {
    return (
      <PageContainer
        title="Attendance Monitor"
        description="Company-wide presence tracking and attendance logs."
      >
        <EmptyState
          icon={ShieldAlert}
          title="Failed to load attendance"
          description={attendanceRes.error || "Could not retrieve organization attendance logs."}
        />
      </PageContainer>
    );
  }

  const records = attendanceRes.data;

  // Aggregate organizational attendance summary
  const totalWorkingDays = records.length;
  const daysPresent = records.filter((r) => r.status === "present").length;
  const daysLeave = records.filter((r) => r.status === "leave").length;
  const daysAbsent = records.filter((r) => r.status === "absent").length;
  const daysHalfDay = records.filter((r) => r.status === "half_day").length;
  const totalWorkHours = records.reduce((acc, r) => acc + (r.workHours || 0), 0);

  const attendanceRate =
    totalWorkingDays > 0
      ? Math.round(((daysPresent + daysHalfDay * 0.5) / totalWorkingDays) * 100)
      : 100;

  const orgSummary = {
    totalWorkingDays,
    daysPresent,
    daysLeave,
    daysAbsent,
    daysHalfDay,
    attendanceRate,
    totalWorkHours: Math.round(totalWorkHours * 100) / 100,
  };

  return (
    <PageContainer
      title="Attendance Monitor & Verification"
      description="Real-time presence tracking, employee check-in logs, and organizational work hours audit."
      badge={<Badge variant="brand" dot>{records.length} Total Logs</Badge>}
      actions={<EmployeeSwitcher employees={employees} currentEmployeeId={employeeId} />}
    >
      <AttendanceViews
        initialRecords={records}
        summary={orgSummary}
        showEmployeeColumn={true}
      />
    </PageContainer>
  );
}
