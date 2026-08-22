import React from "react";
import { getCurrentUser } from "@/lib/auth/session";
import { fetchEmployeeLeaveOverview } from "@/lib/leave/service";
import { PageContainer } from "@/components/shell/page-container";
import { LeaveViews } from "@/components/leave/leave-views";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ShieldAlert } from "lucide-react";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EmployeeTimeOffPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }

  const res = await fetchEmployeeLeaveOverview(user, user.employeeId || user.id);

  if (!res.success || !res.data) {
    return (
      <PageContainer
        title="Time Off & Leaves"
        description="Manage your leave balance and view time-off request status."
      >
        <EmptyState
          icon={ShieldAlert}
          title="Leave Records Unavailable"
          description={res.error || "Could not retrieve your time-off records."}
        />
      </PageContainer>
    );
  }

  const { requests, allocation } = res.data;

  return (
    <PageContainer
      title="Time Off & Leave Requests"
      description="View available leave balance, submit new time-off requests, and track approval status."
      badge={<Badge variant="brand" dot>{allocation.paidAvailable} PTO Days Available</Badge>}
    >
      <LeaveViews
        initialRequests={requests}
        allocation={allocation}
        showEmployeeColumn={false}
        isAdminView={false}
        employeeId={user.employeeId || user.id}
      />
    </PageContainer>
  );
}
