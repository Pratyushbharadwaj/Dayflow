import React from "react";
import { getCurrentUser } from "@/lib/auth/session";
import { generateAttendanceReport } from "@/lib/reports/attendance-report";
import { generateSalaryReport } from "@/lib/reports/salary-report";
import { PageContainer } from "@/components/shell/page-container";
import { ReportTabs } from "@/components/reports/report-tabs";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { BarChart3 } from "lucide-react";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface EmployeeReportsPageProps {
  searchParams: Promise<{ startDate?: string; endDate?: string }>;
}

export default async function EmployeeReportsPage({ searchParams }: EmployeeReportsPageProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }

  const { startDate, endDate } = await searchParams;

  const [attendanceRes, salaryRes] = await Promise.all([
    generateAttendanceReport(user, {
      employeeId: user.employeeId || user.id,
      startDate,
      endDate,
    }),
    generateSalaryReport(user, {
      employeeId: user.employeeId || user.id,
    }),
  ]);

  if (!attendanceRes.success || !attendanceRes.data) {
    return (
      <PageContainer
        title="Personal Reports"
        description="Attendance logs and compensation statements."
      >
        <EmptyState
          icon={BarChart3}
          title="Failed to Load Reports"
          description={attendanceRes.error || "Could not generate personal reports."}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="Personal Reports & Statements"
      description="Review your personal monthly attendance logs, leave summaries, and compensation statement."
      badge={<Badge variant="brand" dot>Personal Statement</Badge>}
    >
      <ReportTabs
        attendanceReport={attendanceRes.data}
        salaryReport={salaryRes.success ? salaryRes.data : null}
        isEmployeeView={true}
      />
    </PageContainer>
  );
}
