import React from "react";
import Link from "next/link";
import { requireAdminOrHr } from "@/lib/auth/session";
import { getAllEmployees } from "@/lib/repositories/employee";
import { PageContainer } from "@/components/shell/page-container";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Users, Eye, Building, Mail } from "lucide-react";

import { AddEmployeeDialog } from "@/components/employees/add-employee-dialog";

export const dynamic = "force-dynamic";

interface AdminEmployeesPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function AdminEmployeesPage({ searchParams }: AdminEmployeesPageProps) {
  await requireAdminOrHr();
  const { q } = await searchParams;
  const employees = await getAllEmployees(q);

  return (
    <PageContainer
      title="Employee Directory"
      description="Manage organization workforce records, job assignments, and access profiles."
      badge={<Badge variant="brand">{employees.length} Total Employees</Badge>}
      actions={<AddEmployeeDialog />}
    >
      {employees.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No employees found"
          description={q ? `No employee matches query "${q}".` : "No employee records exist in the directory."}
        />
      ) : (
        <div className="rounded-card border border-border bg-surface overflow-hidden shadow-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Employee ID</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Job Position</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((emp) => (
                <TableRow key={emp.id} className="hover:bg-surface-elevated/50 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center text-brand font-semibold text-xs">
                        {emp.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-text-primary text-xs">{emp.name}</span>
                        <span className="text-[11px] text-text-muted flex items-center gap-1">
                          <Mail className="h-2.5 w-2.5" />
                          {emp.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="font-mono text-xs font-semibold text-brand">
                    {emp.loginId}
                  </TableCell>

                  <TableCell className="text-xs text-text-secondary">
                    <span className="flex items-center gap-1.5">
                      <Building className="h-3.5 w-3.5 text-text-muted" />
                      {emp.department || "Unassigned"}
                    </span>
                  </TableCell>

                  <TableCell className="text-xs text-text-primary font-medium">
                    {emp.jobPosition || "Employee"}
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant={emp.role === "admin" ? "brand" : emp.role === "hr" ? "info" : "default"}
                      dot
                    >
                      {emp.role === "admin" ? "Admin" : emp.role === "hr" ? "HR" : "Employee"}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-right">
                    <Link href={`/dashboard/admin/employees/${emp.id}`}>
                      <Button size="sm" variant="ghost" className="h-8 gap-1.5 text-xs text-brand hover:text-brand-hover">
                        <Eye className="h-3.5 w-3.5" />
                        <span>View Profile</span>
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </PageContainer>
  );
}
