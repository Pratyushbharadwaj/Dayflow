import React from "react";
import { requireAdminOrHr } from "@/lib/auth/session";
import { generateAttendanceReport } from "@/lib/reports/attendance-report";
import { generateSalaryReport } from "@/lib/reports/salary-report";
import { generateWorkforceAnalytics } from "@/lib/reports/analytics";
import { PageContainer } from "@/components/shell/page-container";
import { ReportTabs } from "@/components/reports/report-tabs";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ShieldAlert } from "lucide-react";

export const dynamic = "force-dynamic";

interface AdminReportsPageProps {
  searchParams: Promise<{
    startDate?: string;
    endDate?: string;
    department?: string;
    employeeId?: string;
  }>;
}

export default async function AdminReportsPage({ searchParams }: AdminReportsPageProps) {
  const adminUser = await requireAdminOrHr();
  const { startDate, endDate, department, employeeId } = await searchParams;

  const [attendanceRes, salaryRes, analyticsRes] = await Promise.all([
    generateAttendanceReport(adminUser, {
      startDate,
      endDate,
      department,
      employeeId,
    }),
    generateSalaryReport(adminUser, {
      department,
      employeeId,
    }),
    generateWorkforceAnalytics(adminUser),
  ]);

  if (!attendanceRes.success || !attendanceRes.data) {
    return (
      <PageContainer
        title="Workforce Reports & Analytics"
        description="Company-wide attendance summaries, payroll reports, and workforce analytics."
      >
        <EmptyState
          icon={ShieldAlert}
          title="Failed to Load Reports"
          description={attendanceRes.error || "Could not generate organization reports."}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="Workforce Reports & Analytics"
      description="Aggregated company-wide attendance logs, compensation distribution, and department analytics with CSV export."
      badge={<Badge variant="brand" dot>Executive Reporting</Badge>}
    >
      <ReportTabs
        attendanceReport={attendanceRes.data}
        salaryReport={salaryRes.success ? salaryRes.data : null}
        analytics={analyticsRes.success ? analyticsRes.data : null}
        isEmployeeView={false}
      />
    </PageContainer>
  );
}
