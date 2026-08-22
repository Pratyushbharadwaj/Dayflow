import * as React from "react";
import { TimeOffRequest, TimeOffStatus } from "@/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Calendar, ExternalLink, User, MessageSquare, CheckSquare } from "lucide-react";
import { cn } from "@/lib/utils";

interface LeaveHistoryTableProps {
  requests: TimeOffRequest[];
  showEmployeeColumn?: boolean;
  onReviewClick?: (request: TimeOffRequest) => void;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function LeaveStatusBadge({ status }: { status: TimeOffStatus }) {
  const config = {
    pending: {
      label: "Pending Review",
      className: "text-status-warning bg-status-warning-bg border-status-warning/30",
      dotClass: "bg-status-warning",
    },
    approved: {
      label: "Approved",
      className: "text-status-success bg-status-success-bg border-status-success/30",
      dotClass: "bg-status-success",
    },
    rejected: {
      label: "Rejected",
      className: "text-status-danger bg-status-danger-bg border-status-danger/30",
      dotClass: "bg-status-danger",
    },
  }[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-badge text-[11px] font-semibold border",
        config.className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", config.dotClass)} />
      <span>{config.label}</span>
    </span>
  );
}

export function LeaveHistoryTable({
  requests,
  showEmployeeColumn = false,
  onReviewClick,
  emptyTitle = "No Time-Off Requests",
  emptyDescription = "No leave requests found matching the active criteria.",
}: LeaveHistoryTableProps) {
  if (requests.length === 0) {
    return (
      <EmptyState
        icon={Calendar}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  const getLeaveTypeBadge = (type: TimeOffRequest["type"]) => {
    switch (type) {
      case "paid":
        return <Badge variant="brand">Paid</Badge>;
      case "sick":
        return <Badge variant="info">Sick</Badge>;
      case "unpaid":
        return <Badge variant="warning">Unpaid</Badge>;
    }
  };

  return (
    <div className="rounded-card border border-border bg-surface overflow-hidden shadow-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Dates</TableHead>
            {showEmployeeColumn && <TableHead>Employee</TableHead>}
            <TableHead>Type</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>Remarks</TableHead>
            <TableHead>Document</TableHead>
            <TableHead>Feedback</TableHead>
            <TableHead>Status</TableHead>
            {onReviewClick && <TableHead className="text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((req) => (
            <TableRow key={req.id} className="hover:bg-surface-elevated/50 transition-colors">
              {/* Dates */}
              <TableCell className="font-mono text-xs font-semibold text-text-primary whitespace-nowrap">
                {req.startDate === req.endDate ? (
                  <span>{req.startDate}</span>
                ) : (
                  <span>
                    {req.startDate} <span className="text-text-muted">to</span> {req.endDate}
                  </span>
                )}
              </TableCell>

              {/* Employee Column (if visible) */}
              {showEmployeeColumn && (
                <TableCell>
                  <div className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-brand" />
                    <div className="flex flex-col">
                      <span className="font-semibold text-xs text-text-primary">
                        {req.employeeName || "Employee"}
                      </span>
                      <span className="text-[10px] font-mono text-text-muted">
                        {req.employeeLoginId}
                      </span>
                    </div>
                  </div>
                </TableCell>
              )}

              {/* Type */}
              <TableCell>{getLeaveTypeBadge(req.type)}</TableCell>

              {/* Duration */}
              <TableCell className="font-mono text-xs font-bold text-text-primary">
                {req.daysCount} {req.daysCount === 1 ? "day" : "days"}
              </TableCell>

              {/* Remarks */}
              <TableCell className="text-xs text-text-secondary max-w-[160px] truncate" title={req.remarks}>
                {req.remarks || <span className="text-text-muted italic">None</span>}
              </TableCell>

              {/* Attachment */}
              <TableCell>
                {req.attachmentUrl ? (
                  <a
                    href={req.attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand hover:underline inline-flex items-center gap-1 text-xs font-medium"
                  >
                    <span>Doc</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="text-text-muted text-xs">--</span>
                )}
              </TableCell>

              {/* Reviewer Feedback / Comments */}
              <TableCell className="text-xs text-text-secondary max-w-[140px] truncate" title={req.reviewerComment}>
                {req.reviewerComment ? (
                  <div className="flex items-center gap-1 text-text-primary">
                    <MessageSquare className="h-3 w-3 text-brand shrink-0" />
                    <span className="truncate">{req.reviewerComment}</span>
                  </div>
                ) : (
                  <span className="text-text-muted text-xs">--</span>
                )}
              </TableCell>

              {/* Status Badge */}
              <TableCell>
                <LeaveStatusBadge status={req.status} />
              </TableCell>

              {/* Action Column */}
              {onReviewClick && (
                <TableCell className="text-right">
                  {req.status === "pending" ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onReviewClick(req)}
                      className="h-7 text-xs font-semibold gap-1"
                    >
                      <CheckSquare className="h-3.5 w-3.5 text-brand" />
                      <span>Review</span>
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onReviewClick(req)}
                      className="h-7 text-xs text-text-muted"
                    >
                      <span>View</span>
                    </Button>
                  )}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
