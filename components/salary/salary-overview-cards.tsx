import * as React from "react";
import { SalaryBreakupCalculation } from "@/lib/salary/calculations";
import { KpiCard } from "@/components/ui/kpi-card";
import { Banknote, TrendingUp, ShieldCheck, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

interface SalaryOverviewCardsProps {
  breakup: SalaryBreakupCalculation;
  className?: string;
}

export function SalaryOverviewCards({ breakup, className }: SalaryOverviewCardsProps) {
  const formatCurrency = (val: number) => {
    return `₹${val.toLocaleString("en-IN")}`;
  };

  return (
    <div className={cn("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4", className)}>
      <KpiCard
        title="Monthly Gross Wage"
        value={formatCurrency(breakup.wage)}
        icon={Banknote}
        iconColor="text-brand"
        subtitle="Fixed compensation model"
      />
      <KpiCard
        title="Annual Cost to Company (CTC)"
        value={formatCurrency(breakup.annualCtc)}
        icon={TrendingUp}
        iconColor="text-status-success"
        subtitle="Annual compensation basis"
      />
      <KpiCard
        title="Statutory Deductions"
        value={formatCurrency(breakup.totalDeductions)}
        icon={ShieldCheck}
        iconColor="text-status-warning"
        subtitle={`PF (₹${breakup.employeePf.toLocaleString("en-IN")}) + PT (₹${breakup.professionalTax})`}
      />
      <KpiCard
        title="Est. Net Take-Home"
        value={formatCurrency(breakup.netTakeHome)}
        icon={Wallet}
        iconColor="text-status-info"
        trend={{
          value: formatCurrency(breakup.netTakeHome),
          direction: "up",
          label: "Monthly direct disbursement",
        }}
      />
    </div>
  );
}
