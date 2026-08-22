"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Employee } from "@/types";
import { Select } from "@/components/ui/select";
import { UserCheck } from "lucide-react";

interface EmployeeSwitcherProps {
  employees: Employee[];
  currentEmployeeId?: string;
  className?: string;
}

export function EmployeeSwitcher({
  employees,
  currentEmployeeId,
  className,
}: EmployeeSwitcherProps) {
  const router = useRouter();

  const handleSelect = (empId: string) => {
    if (empId && empId !== "SELECT") {
      router.push(`/dashboard/admin/employees/${empId}`);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <UserCheck className="h-4 w-4 text-brand shrink-0" />
      <Select
        value={currentEmployeeId || "SELECT"}
        onValueChange={handleSelect}
        placeholder="Switch Employee Context"
        className={className}
        options={[
          { value: "SELECT", label: "Select Employee..." },
          ...employees.map((e) => ({
            value: e.id,
            label: `${e.name} (${e.loginId})`,
          })),
        ]}
      />
    </div>
  );
}
