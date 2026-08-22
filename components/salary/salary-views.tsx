"use client";

import * as React from "react";
import { EmployeeSalaryOverview } from "@/types";
import { SalaryBreakupCalculation } from "@/lib/salary/calculations";
import { SalaryOverviewCards } from "./salary-overview-cards";
import { SalaryComponentsTable } from "./salary-components-table";
import { EditSalaryDialog } from "./edit-salary-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Banknote, Search, Settings2, User, Lock } from "lucide-react";
import { useRouter } from "next/navigation";

interface SalaryViewsProps {
  initialStructure?: EmployeeSalaryOverview | null;
  breakup?: SalaryBreakupCalculation | null;
  records?: EmployeeSalaryOverview[];
  isAdminView?: boolean;
}

export function SalaryViews({
  initialStructure,
  breakup,
  records = [],
  isAdminView = false,
}: SalaryViewsProps) {
  const router = useRouter();
  const [selectedRecordForEdit, setSelectedRecordForEdit] = React.useState<EmployeeSalaryOverview | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [departmentFilter, setDepartmentFilter] = React.useState("ALL");

  const formatCurrency = (val: number) => `₹${val.toLocaleString("en-IN")}`;

  // Extract unique departments for admin filter
  const departments = React.useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => {
      if (r.employeeDepartment) set.add(r.employeeDepartment);
    });
    return Array.from(set);
  }, [records]);

  // Filtered records for admin view
  const filteredRecords = React.useMemo(() => {
    return records.filter((r) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (r.employeeName && r.employeeName.toLowerCase().includes(q)) ||
        (r.employeeLoginId && r.employeeLoginId.toLowerCase().includes(q)) ||
        (r.employeeDepartment && r.employeeDepartment.toLowerCase().includes(q)) ||
        (r.employeeJobPosition && r.employeeJobPosition.toLowerCase().includes(q));

      const matchesDept =
        departmentFilter === "ALL" || r.employeeDepartment === departmentFilter;

      return matchesSearch && matchesDept;
    });
  }, [records, searchQuery, departmentFilter]);

  const handleRefresh = () => {
    router.refresh();
  };

  // If viewing employee's own salary
  if (!isAdminView && initialStructure && breakup) {
    return (
      <div className="space-y-6">
        {/* Read-Only Notice */}
        <div className="p-3 rounded-input bg-surface-elevated border border-border flex items-center justify-between text-xs text-text-secondary">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-brand shrink-0" />
            <span>Salary information is <strong>read-only</strong>. Official compensation records as of <strong className="font-mono text-text-primary">{initialStructure.effectiveDate}</strong>.</span>
          </div>
          <Badge variant="brand">Fixed Wage Model</Badge>
        </div>

        {/* Overview KPI Cards */}
        <SalaryOverviewCards breakup={breakup} />

        {/* Components Table */}
        <SalaryComponentsTable salary={initialStructure} readOnly={true} />
      </div>
    );
  }

  // Admin Workforce Payroll View
  return (
    <div className="space-y-6">
      {/* Search, Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-2 border-b border-border/40">
        <div className="flex items-center gap-2.5 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employee, position..."
              className="pl-8 text-xs h-9"
            />
          </div>

          <Select
            value={departmentFilter}
            onValueChange={setDepartmentFilter}
            className="w-40 text-xs"
            options={[
              { value: "ALL", label: "All Departments" },
              ...departments.map((d) => ({ value: d, label: d })),
            ]}
          />
        </div>

        <div className="text-xs text-text-muted font-mono self-end sm:self-auto">
          {filteredRecords.length} Employee Profiles
        </div>
      </div>

      {/* Workforce Salary Table */}
      {filteredRecords.length === 0 ? (
        <EmptyState
          icon={Banknote}
          title="No Salary Structures Found"
          description="No employee salary profiles match your search criteria."
        />
      ) : (
        <div className="rounded-card border border-border bg-surface overflow-hidden shadow-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Monthly Wage</TableHead>
                <TableHead>Basic Salary</TableHead>
                <TableHead>HRA</TableHead>
                <TableHead>Allowances</TableHead>
                <TableHead>PF & Deductions</TableHead>
                <TableHead>Effective Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.map((rec) => {
                const totalAllowances =
                  rec.standardAllowance + rec.performanceBonus + rec.lta + rec.fixedAllowance;
                const totalDeductions = rec.employeePf + rec.professionalTax;

                return (
                  <TableRow key={rec.id} className="hover:bg-surface-elevated/50">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-3.5 w-3.5 text-brand" />
                        <div className="flex flex-col">
                          <span className="font-bold text-xs text-text-primary">
                            {rec.employeeName || "Employee"}
                          </span>
                          <span className="font-mono text-[10px] text-text-muted">
                            {rec.employeeLoginId}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="text-xs text-text-secondary">
                      {rec.employeeDepartment || "Engineering"}
                    </TableCell>

                    <TableCell className="font-mono text-xs font-bold text-text-primary">
                      {formatCurrency(rec.wage)}
                    </TableCell>

                    <TableCell className="font-mono text-xs text-text-primary">
                      {formatCurrency(rec.basic)}
                    </TableCell>

                    <TableCell className="font-mono text-xs text-text-primary">
                      {formatCurrency(rec.hra)}
                    </TableCell>

                    <TableCell className="font-mono text-xs text-text-secondary">
                      {formatCurrency(totalAllowances)}
                    </TableCell>

                    <TableCell className="font-mono text-xs text-status-warning">
                      -{formatCurrency(totalDeductions)}
                    </TableCell>

                    <TableCell className="font-mono text-xs text-text-muted">
                      {rec.effectiveDate}
                    </TableCell>

                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setSelectedRecordForEdit(rec)}
                        className="h-7 text-xs font-semibold gap-1"
                      >
                        <Settings2 className="h-3.5 w-3.5 text-brand" />
                        <span>Configure</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Edit Salary Modal */}
      <EditSalaryDialog
        salary={selectedRecordForEdit}
        open={Boolean(selectedRecordForEdit)}
        onOpenChange={(open) => !open && setSelectedRecordForEdit(null)}
        employeeName={selectedRecordForEdit?.employeeName}
        onSuccess={handleRefresh}
      />
    </div>
  );
}
