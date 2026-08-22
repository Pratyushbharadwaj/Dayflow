import * as React from "react";
import { LeaveAllocation } from "@/types";
import { KpiCard } from "@/components/ui/kpi-card";
import { Calendar, Stethoscope, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface LeaveAllocationCardsProps {
  allocation: LeaveAllocation;
  className?: string;
}

export function LeaveAllocationCards({ allocation, className }: LeaveAllocationCardsProps) {
  return (
    <div className={cn("grid grid-cols-1 sm:grid-cols-3 gap-4", className)}>
      <KpiCard
        title="Paid Time Off (PTO)"
        value={`${allocation.paidAvailable} Days`}
        icon={Calendar}
        iconColor="text-brand"
        subtitle={`${allocation.paidUsed} days used of ${allocation.paidTotal} annual allocation`}
      />
      <KpiCard
        title="Sick Time Off"
        value={`${allocation.sickAvailable} Days`}
        icon={Stethoscope}
        iconColor="text-status-info"
        subtitle={`${allocation.sickUsed} days used of ${allocation.sickTotal} medical quota`}
      />
      <KpiCard
        title="Unpaid Time Off"
        value={`${allocation.unpaidUsed} Days`}
        icon={AlertCircle}
        iconColor="text-status-warning"
        subtitle="Unpaid leaves taken this cycle"
      />
    </div>
  );
}
