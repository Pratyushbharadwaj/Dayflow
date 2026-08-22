"use client";

import * as React from "react";
import { Employee, AttendanceStatus } from "@/types";
import { EmployeeCard } from "./employee-card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { Drawer, DrawerHeader, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { ProfileHeader } from "@/components/profile/profile-header";
import { ProfileTabs } from "@/components/profile/profile-tabs";
import { Users, Search, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmployeeGridProps {
  employees: Employee[];
  enablePreviewDrawer?: boolean;
}

// Deterministic mock attendance status mapping for fixture demonstration
function getMockAttendanceStatus(empId: string): AttendanceStatus {
  if (empId.includes("001")) return "present";
  if (empId.includes("002")) return "leave";
  if (empId.includes("003")) return "half_day";
  return "present";
}

export function EmployeeGrid({
  employees,
  enablePreviewDrawer = true,
}: EmployeeGridProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedDepartment, setSelectedDepartment] = React.useState("ALL");
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  const [previewEmployee, setPreviewEmployee] = React.useState<Employee | null>(null);

  // Extract unique departments
  const departments = React.useMemo(() => {
    const set = new Set<string>();
    employees.forEach((e) => {
      if (e.department) set.add(e.department);
    });
    return Array.from(set);
  }, [employees]);

  // Filtered employee list
  const filteredEmployees = React.useMemo(() => {
    return employees.filter((emp) => {
      const matchesQuery =
        !searchQuery.trim() ||
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.loginId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (emp.jobPosition && emp.jobPosition.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesDept =
        selectedDepartment === "ALL" || emp.department === selectedDepartment;

      return matchesQuery && matchesDept;
    });
  }, [employees, searchQuery, selectedDepartment]);

  return (
    <div className="space-y-4">
      {/* Search, Filter & View Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-2 border-b border-border/40">
        <div className="flex items-center gap-2.5 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, ID, position..."
              className="pl-8 text-xs h-9"
            />
          </div>

          <Select
            value={selectedDepartment}
            onValueChange={setSelectedDepartment}
            className="w-40 text-xs"
            options={[
              { value: "ALL", label: "All Departments" },
              ...departments.map((d) => ({ value: d, label: d })),
            ]}
          />
        </div>

        <div className="flex items-center gap-1 self-end sm:self-auto">
          <Button
            size="sm"
            variant={viewMode === "grid" ? "secondary" : "ghost"}
            onClick={() => setViewMode("grid")}
            className="h-8 w-8 p-0"
            aria-label="Grid View"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant={viewMode === "list" ? "secondary" : "ghost"}
            onClick={() => setViewMode("list")}
            className="h-8 w-8 p-0"
            aria-label="List View"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Grid or List View */}
      {filteredEmployees.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching employees"
          description={
            searchQuery || selectedDepartment !== "ALL"
              ? "No employee records match the active search and filter criteria."
              : "No employee records registered in the directory."
          }
          actionLabel={searchQuery || selectedDepartment !== "ALL" ? "Reset Filters" : undefined}
          onAction={() => {
            setSearchQuery("");
            setSelectedDepartment("ALL");
          }}
        />
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              : "space-y-3"
          }
        >
          {filteredEmployees.map((emp) => (
            <EmployeeCard
              key={emp.id}
              employee={emp}
              status={getMockAttendanceStatus(emp.id)}
              href={enablePreviewDrawer ? undefined : `/dashboard/admin/employees/${emp.id}`}
              onView={enablePreviewDrawer ? (e) => setPreviewEmployee(e) : undefined}
            />
          ))}
        </div>
      )}

      {/* View-Only Employee Profile Drawer */}
      <Drawer
        open={Boolean(previewEmployee)}
        onOpenChange={(open) => !open && setPreviewEmployee(null)}
        side="right"
        className="w-full max-w-2xl p-6 overflow-y-auto"
      >
        {previewEmployee && (
          <div className="space-y-6 text-left">
            <DrawerHeader className="p-0">
              <DrawerTitle>Employee Overview (View-Only)</DrawerTitle>
              <DrawerDescription>
                Compact employee record preview.
              </DrawerDescription>
            </DrawerHeader>

            <ProfileHeader
              employee={previewEmployee}
              viewerRole="admin"
              isSelf={false}
              onOpenEdit={() => {}}
            />

            <ProfileTabs
              employee={previewEmployee}
              viewerRole="admin"
              isSelf={false}
            />
          </div>
        )}
      </Drawer>
    </div>
  );
}
