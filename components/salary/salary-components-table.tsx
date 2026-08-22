import * as React from "react";
import { SalaryStructure } from "@/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Banknote, ArrowUpRight, ArrowDownRight } from "lucide-react";

interface SalaryComponentsTableProps {
  salary: SalaryStructure;
  readOnly?: boolean;
}

export function SalaryComponentsTable({ salary }: SalaryComponentsTableProps) {
  const formatCurrency = (val: number) => `₹${val.toLocaleString("en-IN")}`;

  const earningsComponents = [
    {
      name: "Basic Salary",
      basis: "50% of Wage",
      amount: salary.basic,
      type: "Taxable Core",
    },
    {
      name: "House Rent Allowance (HRA)",
      basis: "50% of Basic",
      amount: salary.hra,
      type: "Exemption Eligible",
    },
    {
      name: "Standard Allowance",
      basis: "Fixed Statutory Allowance",
      amount: salary.standardAllowance,
      type: "Fixed",
    },
    {
      name: "Performance Bonus",
      basis: "8.33% of Basic",
      amount: salary.performanceBonus,
      type: "Variable Incentive",
    },
    {
      name: "Leave Travel Allowance (LTA)",
      basis: "8.33% of Basic",
      amount: salary.lta,
      type: "Travel Exemption",
    },
    {
      name: "Fixed Allowance",
      basis: "Wage Balance Balancing Component",
      amount: salary.fixedAllowance,
      type: "Balancing Component",
    },
  ];

  const totalEarnings =
    salary.basic +
    salary.hra +
    salary.standardAllowance +
    salary.performanceBonus +
    salary.lta +
    salary.fixedAllowance;

  const deductionsComponents = [
    {
      name: "Employee Provident Fund (PF)",
      basis: "12% of Basic Salary",
      amount: salary.employeePf,
      type: "Employee Contribution",
    },
    {
      name: "Professional Tax (PT)",
      basis: "State Statutory Deduction",
      amount: salary.professionalTax,
      type: "Statutory Tax",
    },
    {
      name: "Employer Provident Fund (PF)",
      basis: "12% of Basic Salary",
      amount: salary.employerPf,
      type: "Employer Direct Contribution",
    },
  ];

  const totalEmployeeDeductions = salary.employeePf + salary.professionalTax;
  const netTakeHome = totalEarnings - totalEmployeeDeductions;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 1. Earnings Breakdown Table */}
      <Card className="bg-surface border-border shadow-card overflow-hidden">
        <CardHeader className="pb-3 border-b border-border/40">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <ArrowUpRight className="h-4 w-4 text-status-success" />
                <span>Earnings Breakdown (Monthly)</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Base salary and allocated monthly allowances
              </CardDescription>
            </div>
            <Badge variant="success">Gross: {formatCurrency(totalEarnings)}</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Component</TableHead>
                <TableHead>Calculation Basis</TableHead>
                <TableHead className="text-right">Monthly Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {earningsComponents.map((item) => (
                <TableRow key={item.name} className="hover:bg-surface-elevated/50">
                  <TableCell className="font-semibold text-xs text-text-primary">
                    {item.name}
                  </TableCell>
                  <TableCell className="text-xs text-text-secondary">
                    {item.basis}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs font-bold text-text-primary">
                    {formatCurrency(item.amount)}
                  </TableCell>
                </TableRow>
              ))}
              {/* Total Earnings Row */}
              <TableRow className="bg-surface-elevated font-bold border-t border-border">
                <TableCell colSpan={2} className="text-xs text-text-primary uppercase tracking-wider">
                  Total Monthly Gross Earnings
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-status-success font-bold">
                  {formatCurrency(totalEarnings)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 2. Statutory Deductions Breakdown Table */}
      <Card className="bg-surface border-border shadow-card overflow-hidden">
        <CardHeader className="pb-3 border-b border-border/40">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <ArrowDownRight className="h-4 w-4 text-status-warning" />
                <span>Statutory Deductions (Monthly)</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Provident fund and professional taxes
              </CardDescription>
            </div>
            <Badge variant="warning">Deductions: {formatCurrency(totalEmployeeDeductions)}</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Deduction</TableHead>
                <TableHead>Rate Basis</TableHead>
                <TableHead className="text-right">Monthly Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deductionsComponents.map((item) => (
                <TableRow key={item.name} className="hover:bg-surface-elevated/50">
                  <TableCell className="font-semibold text-xs text-text-primary">
                    {item.name}
                  </TableCell>
                  <TableCell className="text-xs text-text-secondary">
                    {item.basis}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs font-bold text-text-primary">
                    {formatCurrency(item.amount)}
                  </TableCell>
                </TableRow>
              ))}
              {/* Total Deductions Row */}
              <TableRow className="bg-surface-elevated font-bold border-t border-border">
                <TableCell colSpan={2} className="text-xs text-text-primary uppercase tracking-wider">
                  Total Employee Deductions
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-status-danger font-bold">
                  -{formatCurrency(totalEmployeeDeductions)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>

          {/* Bottom Net Disbursable Box */}
          <div className="p-4 bg-surface-elevated/80 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Banknote className="h-5 w-5 text-status-info" />
              <div>
                <p className="text-xs font-bold text-text-primary">Net Monthly Disbursable</p>
                <p className="text-[10px] text-text-muted">Gross earnings minus employee deductions</p>
              </div>
            </div>
            <span className="font-mono text-base font-bold text-status-info">
              {formatCurrency(netTakeHome)}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
