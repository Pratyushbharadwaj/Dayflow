"use client";

import * as React from "react";
import { TimeOffRequest, LeaveAllocation } from "@/types";
import { LeaveHistoryTable } from "./leave-history-table";
import { LeaveAllocationCards } from "./leave-allocation-cards";
import { LeaveRequestDialog } from "./leave-request-dialog";
import { AdminLeaveReviewDialog } from "./admin-leave-review-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Search, Inbox } from "lucide-react";
import { useRouter } from "next/navigation";

interface LeaveViewsProps {
  initialRequests: TimeOffRequest[];
  allocation?: LeaveAllocation | null;
  showEmployeeColumn?: boolean;
  isAdminView?: boolean;
  employeeId?: string;
}

export function LeaveViews({
  initialRequests,
  allocation,
  showEmployeeColumn = false,
  isAdminView = false,
  employeeId,
}: LeaveViewsProps) {
  const router = useRouter();
  const [requests] = React.useState<TimeOffRequest[]>(initialRequests);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const [typeFilter, setTypeFilter] = React.useState<string>("ALL");
  const [activeTab, setActiveTab] = React.useState<string>(isAdminView ? "pending" : "all");

  // Modals state
  const [isRequestDialogOpen, setIsRequestDialogOpen] = React.useState(false);
  const [reviewingRequest, setReviewingRequest] = React.useState<TimeOffRequest | null>(null);

  // Filtered list
  const filteredRequests = React.useMemo(() => {
    return requests.filter((req) => {
      // 1. Search Query
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        req.startDate.includes(q) ||
        req.endDate.includes(q) ||
        (req.employeeName && req.employeeName.toLowerCase().includes(q)) ||
        (req.employeeLoginId && req.employeeLoginId.toLowerCase().includes(q)) ||
        (req.employeeDepartment && req.employeeDepartment.toLowerCase().includes(q)) ||
        (req.remarks && req.remarks.toLowerCase().includes(q));

      // 2. Status Dropdown Filter
      const matchesStatus =
        statusFilter === "ALL" ? true : req.status === statusFilter;

      // 3. Type Filter
      const matchesType = typeFilter === "ALL" ? true : req.type === typeFilter;

      // 4. Tab
      let matchesTab = true;
      if (activeTab === "pending") {
        matchesTab = req.status === "pending";
      } else if (activeTab === "approved") {
        matchesTab = req.status === "approved";
      } else if (activeTab === "rejected") {
        matchesTab = req.status === "rejected";
      }

      return matchesSearch && matchesStatus && matchesType && matchesTab;
    });
  }, [requests, searchQuery, statusFilter, typeFilter, activeTab]);

  const handleRefresh = () => {
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* 1. Allocation Overview (if provided) */}
      {allocation && <LeaveAllocationCards allocation={allocation} />}

      {/* 2. Controls Toolbar: Tabs, Search, Filter, and Submit button */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-2 border-b border-border/40">
          {/* Status Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={(val) => {
              setActiveTab(val);
              setStatusFilter("ALL");
            }}
            className="w-auto"
          >
            <TabsList>
              <TabsTrigger value="all">All Requests</TabsTrigger>
              <TabsTrigger value="pending" className="gap-1.5">
                <Inbox className="h-3.5 w-3.5" />
                <span>Pending</span>
              </TabsTrigger>
              <TabsTrigger value="approved">Approved</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Right actions: Search, Filters & Request Button */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-52">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search requests..."
                className="pl-8 text-xs h-9"
              />
            </div>

            <Select
              value={typeFilter}
              onValueChange={setTypeFilter}
              className="w-32 text-xs"
              options={[
                { value: "ALL", label: "All Types" },
                { value: "paid", label: "Paid" },
                { value: "sick", label: "Sick" },
                { value: "unpaid", label: "Unpaid" },
              ]}
            />

            <Select
              value={statusFilter}
              onValueChange={setStatusFilter}
              className="w-32 text-xs"
              options={[
                { value: "ALL", label: "All Status" },
                { value: "pending", label: "Pending" },
                { value: "approved", label: "Approved" },
                { value: "rejected", label: "Rejected" },
              ]}
            />

            {!isAdminView && (
              <Button
                onClick={() => setIsRequestDialogOpen(true)}
                className="gap-1.5 h-9 text-xs font-bold"
              >
                <Plus className="h-4 w-4" />
                <span>Request Time Off</span>
              </Button>
            )}
          </div>
        </div>

        {/* 3. Requests Table */}
        <LeaveHistoryTable
          requests={filteredRequests}
          showEmployeeColumn={showEmployeeColumn}
          onReviewClick={isAdminView ? (req) => setReviewingRequest(req) : undefined}
          emptyTitle={
            activeTab === "pending"
              ? "No Pending Leave Requests"
              : "No Time-Off Records Found"
          }
          emptyDescription={
            activeTab === "pending"
              ? "All employee time-off requests have been reviewed and resolved."
              : "No leave requests match the active filter criteria."
          }
        />
      </div>

      {/* Employee Submit Request Dialog */}
      <LeaveRequestDialog
        open={isRequestDialogOpen}
        onOpenChange={setIsRequestDialogOpen}
        employeeId={employeeId}
        onSuccess={handleRefresh}
      />

      {/* Admin Review Dialog */}
      <AdminLeaveReviewDialog
        request={reviewingRequest}
        open={Boolean(reviewingRequest)}
        onOpenChange={(open) => !open && setReviewingRequest(null)}
        onSuccess={handleRefresh}
      />
    </div>
  );
}
