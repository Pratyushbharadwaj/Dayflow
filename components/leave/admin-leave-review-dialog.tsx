"use client";

import * as React from "react";
import { TimeOffRequest } from "@/types";
import { reviewLeaveRequestAction } from "@/lib/leave/actions";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  ExternalLink,
  User,
} from "lucide-react";

interface AdminLeaveReviewDialogProps {
  request: TimeOffRequest | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function AdminLeaveReviewDialog({
  request,
  open,
  onOpenChange,
  onSuccess,
}: AdminLeaveReviewDialogProps) {
  const [adminComments, setAdminComments] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open && request) {
      setAdminComments(request.reviewerComment || "");
      setErrorMessage(null);
    }
  }, [open, request]);

  if (!request) return null;

  const handleReview = async (decision: "approved" | "rejected") => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await reviewLeaveRequestAction({
        requestId: request.id,
        decision,
        adminComments: adminComments.trim() || undefined,
      });

      if (!res.success) {
        setErrorMessage(res.error || `Failed to ${decision} request.`);
        return;
      }

      onSuccess?.();
      onOpenChange(false);
    } catch {
      setErrorMessage(`An unexpected error occurred during review.`);
    } finally {
      setIsLoading(false);
    }
  };

  const getLeaveTypeBadge = (type: TimeOffRequest["type"]) => {
    switch (type) {
      case "paid":
        return <Badge variant="brand">Paid Time Off</Badge>;
      case "sick":
        return <Badge variant="info">Sick Time Off</Badge>;
      case "unpaid":
        return <Badge variant="warning">Unpaid Leave</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-brand" />
              <span>Review Time-Off Request</span>
            </DialogTitle>
            <DialogDescription>
              Evaluate employee leave submission and determine approval status.
            </DialogDescription>
          </DialogHeader>

          {errorMessage && (
            <div className="p-3 rounded-input bg-status-danger-bg border border-status-danger/30 text-xs text-status-danger flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Details Overview Card */}
          <div className="rounded-input bg-surface-elevated border border-border p-4 space-y-3 text-xs">
            <div className="flex items-start justify-between gap-2 border-b border-border/40 pb-2">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-brand" />
                <div>
                  <span className="font-bold text-text-primary text-sm">
                    {request.employeeName || "Employee"}
                  </span>
                  <p className="font-mono text-[10px] text-text-muted">
                    {request.employeeLoginId} • {request.employeeDepartment}
                  </p>
                </div>
              </div>
              {getLeaveTypeBadge(request.type)}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 text-text-secondary">
              <div>
                <span className="text-[10px] text-text-muted uppercase font-semibold">Start Date</span>
                <p className="font-mono font-bold text-text-primary">{request.startDate}</p>
              </div>
              <div>
                <span className="text-[10px] text-text-muted uppercase font-semibold">End Date</span>
                <p className="font-mono font-bold text-text-primary">{request.endDate}</p>
              </div>
              <div>
                <span className="text-[10px] text-text-muted uppercase font-semibold">Total Duration</span>
                <p className="font-bold text-text-primary font-mono">{request.daysCount} Days</p>
              </div>
              <div>
                <span className="text-[10px] text-text-muted uppercase font-semibold">Current Status</span>
                <p className="capitalize font-bold text-status-warning">{request.status}</p>
              </div>
            </div>

            {/* Remarks */}
            {request.remarks && (
              <div className="pt-2 border-t border-border/40">
                <span className="text-[10px] text-text-muted uppercase font-semibold">Employee Remarks</span>
                <p className="text-text-primary mt-0.5">{request.remarks}</p>
              </div>
            )}

            {/* Attachment */}
            {request.attachmentUrl && (
              <div className="pt-2 border-t border-border/40 flex items-center justify-between">
                <span className="text-[10px] text-text-muted uppercase font-semibold">Supporting Certificate</span>
                <a
                  href={request.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-brand hover:underline inline-flex items-center gap-1 font-medium text-xs"
                >
                  <span>View Document</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>

          {/* Admin Comments */}
          <div className="space-y-1 text-xs">
            <label className="font-semibold text-text-primary">Admin / Reviewer Comments</label>
            <textarea
              value={adminComments}
              onChange={(e) => setAdminComments(e.target.value)}
              placeholder="Optional notes or feedback for employee..."
              rows={2}
              className="w-full rounded-input border border-border bg-surface-elevated p-2.5 text-xs text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:border-brand transition-colors resize-none"
            />
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => handleReview("rejected")}
              disabled={isLoading}
              className="gap-1.5"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
              <span>Reject Request</span>
            </Button>
            <Button
              type="button"
              onClick={() => handleReview("approved")}
              disabled={isLoading}
              className="bg-status-success hover:bg-status-success/90 text-white font-bold gap-1.5"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              <span>Approve Request</span>
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
