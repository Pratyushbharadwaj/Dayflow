import React from "react";
import { requireAdminOrHr } from "@/lib/auth/session";
import { fetchAdminLeaveOverview } from "@/lib/leave/service";
import { getAllEmployees } from "@/lib/repositories/employee";
import { PageContainer } from "@/components/shell/page-container";
import { LeaveViews } from "@/components/leave/leave-views";
import { EmployeeSwitcher } from "@/components/employees/employee-switcher";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ShieldAlert } from "lucide-react";
import { TimeOffType, TimeOffStatus } from "@/types";

export const dynamic = "force-dynamic";

interface AdminTimeOffPageProps {
  searchParams: Promise<{ employeeId?: string; status?: string; type?: string }>;
}

export default async function AdminTimeOffPage({ searchParams }: AdminTimeOffPageProps) {
  const adminUser = await requireAdminOrHr();
  const { employeeId, status, type } = await searchParams;

  const [leaveRes, employees] = await Promise.all([
    fetchAdminLeaveOverview(adminUser, {
      employeeId,
      status: status as TimeOffStatus | undefined,
      leaveType: type as TimeOffType | undefined,
    }),
    getAllEmployees(),
  ]);

  if (!leaveRes.success || !leaveRes.data) {
    return (
      <PageContainer
        title="Leave Approvals"
        description="Company-wide time-off requests and leave approvals."
      >
        <EmptyState
          icon={ShieldAlert}
          title="Failed to load requests"
          description={leaveRes.error || "Could not retrieve organization leave requests."}
        />
      </PageContainer>
    );
  }

  const requests = leaveRes.data;
  const pendingCount = requests.filter((r) => r.status === "pending").length;

  return (
    <PageContainer
      title="Leave Approvals & Time-Off Management"
      description="Review pending employee time-off requests, verify medical certificates, and grant approvals."
      badge={
        pendingCount > 0 ? (
          <Badge variant="warning" dot>{pendingCount} Pending Approval</Badge>
        ) : (
          <Badge variant="success" dot>All Requests Resolved</Badge>
        )
      }
      actions={<EmployeeSwitcher employees={employees} currentEmployeeId={employeeId} />}
    >
      <LeaveViews
        initialRequests={requests}
        allocation={null}
        showEmployeeColumn={true}
        isAdminView={true}
      />
    </PageContainer>
  );
}
