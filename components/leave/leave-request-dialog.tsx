"use client";

import * as React from "react";
import { TimeOffType } from "@/types";
import { submitLeaveRequestAction } from "@/lib/leave/actions";
import { calculateDaysCount } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Calendar, AlertCircle, Loader2, Paperclip, FileText } from "lucide-react";

interface LeaveRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeId?: string;
  onSuccess?: () => void;
}

export function LeaveRequestDialog({
  open,
  onOpenChange,
  employeeId,
  onSuccess,
}: LeaveRequestDialogProps) {
  const [leaveType, setLeaveType] = React.useState<TimeOffType>("paid");
  const [startDate, setStartDate] = React.useState<string>("");
  const [endDate, setEndDate] = React.useState<string>("");
  const [remarks, setRemarks] = React.useState<string>("");
  const [attachmentUrl, setAttachmentUrl] = React.useState<string>("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  // Set default initial dates when opened
  React.useEffect(() => {
    if (open) {
      const today = new Date().toISOString().split("T")[0];
      setStartDate(today);
      setEndDate(today);
      setRemarks("");
      setAttachmentUrl("");
      setErrorMessage(null);
    }
  }, [open]);

  // Compute duration in days
  const computedDays = React.useMemo(() => {
    if (!startDate || !endDate) return 1;
    if (endDate < startDate) return 0;
    return calculateDaysCount(startDate, endDate);
  }, [startDate, endDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setErrorMessage("Please select valid start and end dates.");
      return;
    }
    if (endDate < startDate) {
      setErrorMessage("End date must be greater than or equal to start date.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await submitLeaveRequestAction({
        employeeId,
        leaveType,
        startDate,
        endDate,
        remarks: remarks.trim() || undefined,
        attachmentUrl: attachmentUrl.trim() || undefined,
      });

      if (!res.success) {
        setErrorMessage(res.error || "Failed to submit leave request.");
        return;
      }

      onSuccess?.();
      onOpenChange(false);
    } catch {
      setErrorMessage("An unexpected error occurred while submitting request.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-brand" />
              <span>Request Time Off</span>
            </DialogTitle>
            <DialogDescription>
              Submit a formal time-off request for review and approval.
            </DialogDescription>
          </DialogHeader>

          {errorMessage && (
            <div className="p-3 rounded-input bg-status-danger-bg border border-status-danger/30 text-xs text-status-danger flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="space-y-3 text-xs">
            {/* Time-Off Type */}
            <div className="space-y-1">
              <label className="font-semibold text-text-primary">Time-Off Type</label>
              <Select
                value={leaveType}
                onValueChange={(val) => setLeaveType(val as TimeOffType)}
                options={[
                  { value: "paid", label: "Paid Time Off (PTO)" },
                  { value: "sick", label: "Sick Time Off" },
                  { value: "unpaid", label: "Unpaid Leave" },
                ]}
              />
            </div>

            {/* Date Range Selection */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-text-primary">Start Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-text-primary">End Date</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate}
                  required
                  className="h-9 text-xs font-mono"
                />
              </div>
            </div>

            {/* Duration Tag */}
            <div className="p-2 rounded-input bg-surface-elevated border border-border flex items-center justify-between text-text-secondary">
              <span>Total Duration:</span>
              <span className="font-bold text-text-primary font-mono">
                {computedDays} {computedDays === 1 ? "Day" : "Days"}
              </span>
            </div>

            {/* Remarks */}
            <div className="space-y-1">
              <label className="font-semibold text-text-primary">Remarks & Reason</label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Reason for time off..."
                rows={2}
                className="w-full rounded-input border border-border bg-surface-elevated p-2.5 text-xs text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:border-brand transition-colors resize-none"
              />
            </div>

            {/* Supporting Attachment URL (e.g. for sick leave) */}
            <div className="space-y-1">
              <label className="font-semibold text-text-primary flex items-center gap-1">
                <Paperclip className="h-3.5 w-3.5 text-text-muted" />
                <span>Supporting Attachment / Certificate URL {leaveType === "sick" ? "(Recommended)" : "(Optional)"}</span>
              </label>
              <Input
                type="url"
                value={attachmentUrl}
                onChange={(e) => setAttachmentUrl(e.target.value)}
                placeholder="https://example.com/medical-certificate.pdf"
                className="h-9 text-xs font-mono"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Discard
            </Button>
            <Button
              type="submit"
              variant="default"
              disabled={isLoading || computedDays <= 0}
              className="gap-1.5"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
              <span>Submit Request</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
