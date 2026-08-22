"use client";

import * as React from "react";
import { AttendanceRecordWithEmployee, AttendanceSummary } from "@/lib/repositories/attendance";
import { AttendanceTable } from "./attendance-table";
import { AttendanceSummaryCards } from "./attendance-summary-cards";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Calendar } from "lucide-react";

interface AttendanceViewsProps {
  initialRecords: AttendanceRecordWithEmployee[];
  summary: AttendanceSummary;
  showEmployeeColumn?: boolean;
}

export function AttendanceViews({
  initialRecords,
  summary,
  showEmployeeColumn = false,
}: AttendanceViewsProps) {
  const [records] = React.useState<AttendanceRecordWithEmployee[]>(initialRecords);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const [activeTab, setActiveTab] = React.useState<string>("weekly");

  // Today's date string
  const todayStr = React.useMemo(() => new Date().toISOString().split("T")[0], []);

  // Filtered records
  const filteredRecords = React.useMemo(() => {
    return records.filter((rec) => {
      // 1. Search Query Filter
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        rec.date.includes(q) ||
        (rec.employeeName && rec.employeeName.toLowerCase().includes(q)) ||
        (rec.employeeLoginId && rec.employeeLoginId.toLowerCase().includes(q)) ||
        (rec.employeeDepartment && rec.employeeDepartment.toLowerCase().includes(q));

      // 2. Status Filter
      const matchesStatus = statusFilter === "ALL" || rec.status === statusFilter;

      // 3. View Mode Filter
      let matchesTab = true;
      if (activeTab === "daily") {
        matchesTab = rec.date === todayStr;
      }

      return matchesSearch && matchesStatus && matchesTab;
    });
  }, [records, searchQuery, statusFilter, activeTab, todayStr]);

  return (
    <div className="space-y-6">
      {/* Summary KPI Cards */}
      <AttendanceSummaryCards summary={summary} />

      {/* Tabs & Filter Bar */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pb-2 border-b border-border/40">
          {/* View Mode Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
            <TabsList>
              <TabsTrigger value="weekly" className="gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                <span>Weekly Log</span>
              </TabsTrigger>
              <TabsTrigger value="daily" className="gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                <span>Today Only</span>
              </TabsTrigger>
              <TabsTrigger value="all">
                <span>All History</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Search & Status Filter */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={showEmployeeColumn ? "Search employee, date..." : "Search date..."}
                className="pl-8 text-xs h-9"
              />
            </div>

            <Select
              value={statusFilter}
              onValueChange={setStatusFilter}
              className="w-36 text-xs"
              options={[
                { value: "ALL", label: "All Statuses" },
                { value: "present", label: "Present" },
                { value: "leave", label: "On Leave" },
                { value: "absent", label: "Absent" },
                { value: "half_day", label: "Half Day" },
              ]}
            />
          </div>
        </div>

        {/* Table View */}
        <AttendanceTable
          records={filteredRecords}
          showEmployeeColumn={showEmployeeColumn}
          emptyTitle={
            activeTab === "daily"
              ? "No Attendance Logs for Today"
              : "No Attendance Records Found"
          }
          emptyDescription={
            activeTab === "daily"
              ? "No check-in entries recorded for today yet."
              : "No attendance logs match the active filter criteria."
          }
        />
      </div>
    </div>
  );
}
