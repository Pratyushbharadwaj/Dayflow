import React from "react";
import { requireAdminOrHr } from "@/lib/auth/session";
import { fetchAdminPayrollOverview } from "@/lib/salary/service";
import { getAllEmployees } from "@/lib/repositories/employee";
import { PageContainer } from "@/components/shell/page-container";
import { SalaryViews } from "@/components/salary/salary-views";
import { KpiCard } from "@/components/ui/kpi-card";
import { EmployeeSwitcher } from "@/components/employees/employee-switcher";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Banknote, TrendingUp, Users, ShieldAlert } from "lucide-react";

export const dynamic = "force-dynamic";

interface AdminPayrollPageProps {
  searchParams: Promise<{ employeeId?: string }>;
}

export default async function AdminPayrollPage({ searchParams }: AdminPayrollPageProps) {
  const adminUser = await requireAdminOrHr();
  const { employeeId } = await searchParams;

  const [payrollRes, employees] = await Promise.all([
    fetchAdminPayrollOverview(adminUser),
    getAllEmployees(),
  ]);

  if (!payrollRes.success || !payrollRes.data) {
    return (
      <PageContainer
        title="Workforce Payroll"
        description="Company-wide compensation structures and wage management."
      >
        <EmptyState
          icon={ShieldAlert}
          title="Failed to load payroll"
          description={payrollRes.error || "Could not retrieve organization salary records."}
        />
      </PageContainer>
    );
  }

  const { records, totalMonthlyPayroll, totalAnnualPayroll, averageWage } = payrollRes.data;

  const formatCurrency = (val: number) => `₹${val.toLocaleString("en-IN")}`;

  return (
    <PageContainer
      title="Payroll & Salary Management"
      description="Configure employee salary structures, component allocations, and statutory deduction rates."
      badge={<Badge variant="brand" dot>{records.length} Salaried Employees</Badge>}
      actions={<EmployeeSwitcher employees={employees} currentEmployeeId={employeeId} />}
    >
      {/* 1. Overview Payroll KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-2">
        <KpiCard
          title="Monthly Total Payroll"
          value={formatCurrency(totalMonthlyPayroll)}
          icon={Banknote}
          iconColor="text-brand"
          subtitle="Monthly gross salary commitment"
        />
        <KpiCard
          title="Annualized Payroll (CTC)"
          value={formatCurrency(totalAnnualPayroll)}
          icon={TrendingUp}
          iconColor="text-status-success"
          subtitle="Annual organization compensation"
        />
        <KpiCard
          title="Average Monthly Wage"
          value={formatCurrency(averageWage)}
          icon={Users}
          iconColor="text-status-info"
          subtitle="Across all salaried positions"
        />
      </div>

      {/* 2. Workforce Salary Table */}
      <SalaryViews
        records={records}
        isAdminView={true}
      />
    </PageContainer>
  );
}
