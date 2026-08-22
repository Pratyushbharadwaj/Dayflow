import React from "react";
import { getCurrentUser } from "@/lib/auth/session";
import { fetchEmployeeSalaryOverview } from "@/lib/salary/service";
import { PageContainer } from "@/components/shell/page-container";
import { SalaryViews } from "@/components/salary/salary-views";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ShieldAlert } from "lucide-react";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EmployeePayrollPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }

  const res = await fetchEmployeeSalaryOverview(user, user.employeeId || user.id);

  if (!res.success || !res.data) {
    return (
      <PageContainer
        title="Salary & Compensation"
        description="Salary breakdown, allowances, and statutory deductions."
      >
        <EmptyState
          icon={ShieldAlert}
          title="Salary Information Unavailable"
          description={res.error || "Could not retrieve your salary details."}
        />
      </PageContainer>
    );
  }

  const { structure, breakup } = res.data;

  return (
    <PageContainer
      title="Salary & Compensation"
      description="Review your monthly wage components, allowance breakup, and statutory deductions."
      badge={<Badge variant="brand" dot>Gross: ₹{structure.wage.toLocaleString("en-IN")}/mo</Badge>}
    >
      <SalaryViews
        initialStructure={structure}
        breakup={breakup}
        isAdminView={false}
      />
    </PageContainer>
  );
}
