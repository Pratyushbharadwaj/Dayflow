"use client";

import * as React from "react";
import { SalaryReportSummary } from "@/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { KpiCard } from "@/components/ui/kpi-card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Download,
  Banknote,
  TrendingUp,
  ShieldCheck,
  Wallet,
  Search,
  Building2,
} from "lucide-react";
import { exportSalaryReportToCsv } from "@/lib/reports/csv-export";

interface SalaryReportViewProps {
  initialReport: SalaryReportSummary;
  isEmployeeView?: boolean;
}

export function SalaryReportView({
  initialReport,
  isEmployeeView = false,
}: SalaryReportViewProps) {
  const [report] = React.useState<SalaryReportSummary>(initialReport);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [departmentFilter, setDepartmentFilter] = React.useState("ALL");

  const formatCurrency = (val: number) => `₹${val.toLocaleString("en-IN")}`;

  // Filter records
  const filteredRecords = React.useMemo(() => {
    return report.records.filter((rec) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (rec.employeeName && rec.employeeName.toLowerCase().includes(q)) ||
        (rec.employeeLoginId && rec.employeeLoginId.toLowerCase().includes(q)) ||
        (rec.employeeDepartment && rec.employeeDepartment.toLowerCase().includes(q)) ||
        (rec.employeeJobPosition && rec.employeeJobPosition.toLowerCase().includes(q));

      const matchesDept =
        departmentFilter === "ALL" || rec.employeeDepartment === departmentFilter;

      return matchesSearch && matchesDept;
    });
  }, [report, searchQuery, departmentFilter]);

  const handleDownloadCsv = () => {
    const csvContent = exportSalaryReportToCsv(report);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `dayflow-payroll-report-${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* 1. KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Monthly Total Payroll"
          value={formatCurrency(report.totalMonthlyWage)}
          icon={Banknote}
          iconColor="text-brand"
          subtitle="Gross monthly compensation"
        />
        <KpiCard
          title="Annualized Payroll (CTC)"
          value={formatCurrency(report.totalAnnualCtc)}
          icon={TrendingUp}
          iconColor="text-status-success"
          subtitle="Cumulative yearly cost to company"
        />
        <KpiCard
          title="Total Statutory Deductions"
          value={formatCurrency(report.totalPfDeductions + report.totalPtDeductions)}
          icon={ShieldCheck}
          iconColor="text-status-warning"
          subtitle={`PF (${formatCurrency(report.totalPfDeductions)}) + PT (${formatCurrency(report.totalPtDeductions)})`}
        />
        <KpiCard
          title="Net Disbursable Payroll"
          value={formatCurrency(report.totalNetDisbursement)}
          icon={Wallet}
          iconColor="text-status-info"
          subtitle="Estimated net direct disbursement"
        />
      </div>

      {/* 2. Department Breakdown Cards (Admin only) */}
      {!isEmployeeView && report.departmentBreakdown.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">
            Department Payroll Distribution
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {report.departmentBreakdown.map((dept) => (
              <Card key={dept.department} className="bg-surface border-border p-4 shadow-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-brand" />
                    <span className="font-bold text-xs text-text-primary">{dept.department}</span>
                  </div>
                  <Badge variant="outline">{dept.employeeCount} Staff</Badge>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="font-mono text-sm font-bold text-text-primary">
                    {formatCurrency(dept.totalMonthlyWage)}
                  </span>
                  <span className="text-[10px] text-text-muted">Avg: {formatCurrency(dept.avgWage)}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 3. Controls & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-2 border-b border-border/40">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employee, title..."
              className="pl-8 text-xs h-9"
            />
          </div>

          {!isEmployeeView && (
            <Select
              value={departmentFilter}
              onValueChange={setDepartmentFilter}
              className="w-40 text-xs"
              options={[
                { value: "ALL", label: "All Departments" },
                ...report.departmentBreakdown.map((d) => ({
                  value: d.department,
                  label: d.department,
                })),
              ]}
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadCsv}
            className="gap-1.5 text-xs font-semibold h-9"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* 4. Detailed Data Table */}
      {filteredRecords.length === 0 ? (
        <EmptyState
          icon={Banknote}
          title="No Salary Records Found"
          description="No salary structures match your active filter criteria."
        />
      ) : (
        <Card className="bg-surface border-border shadow-card overflow-hidden">
          <CardHeader className="pb-3 border-b border-border/40">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Banknote className="h-4 w-4 text-brand" />
                  <span>Salary Structure & Deductions Report</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Fixed compensation breakdown and statutory deductions
                </CardDescription>
              </div>
              <Badge variant="brand">{filteredRecords.length} Employees</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead className="text-right">Monthly Gross</TableHead>
                  <TableHead className="text-right">Basic (50%)</TableHead>
                  <TableHead className="text-right">HRA</TableHead>
                  <TableHead className="text-right">Allowances</TableHead>
                  <TableHead className="text-right">PF & PT</TableHead>
                  <TableHead className="text-right">Net Take-Home</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((rec) => {
                  const totalAllowances =
                    rec.standardAllowance + rec.performanceBonus + rec.lta + rec.fixedAllowance;
                  const totalDeductions = rec.employeePf + rec.professionalTax;
                  const netTakeHome = rec.wage - totalDeductions;

                  return (
                    <TableRow key={rec.id} className="hover:bg-surface-elevated/50">
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-bold text-xs text-text-primary">
                            {rec.employeeName || "Employee"}
                          </span>
                          <span className="font-mono text-[10px] text-text-muted">
                            {rec.employeeLoginId}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-text-secondary">
                        {rec.employeeDepartment || "General"}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-text-primary">
                        {formatCurrency(rec.wage)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-text-primary">
                        {formatCurrency(rec.basic)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-text-primary">
                        {formatCurrency(rec.hra)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-text-secondary">
                        {formatCurrency(totalAllowances)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-status-warning">
                        -{formatCurrency(totalDeductions)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-status-info">
                        {formatCurrency(netTakeHome)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
