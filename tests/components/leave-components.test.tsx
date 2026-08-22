import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { LeaveAllocationCards } from "@/components/leave/leave-allocation-cards";
import { LeaveHistoryTable, LeaveStatusBadge } from "@/components/leave/leave-history-table";
import { LeaveRequestDialog } from "@/components/leave/leave-request-dialog";
import { AdminLeaveReviewDialog } from "@/components/leave/admin-leave-review-dialog";
import { LeaveViews } from "@/components/leave/leave-views";
import { TimeOffRequest, LeaveAllocation } from "@/types";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

const mockAllocation: LeaveAllocation = {
  paidAvailable: 22,
  paidTotal: 24,
  paidUsed: 2,
  sickAvailable: 7,
  sickTotal: 7,
  sickUsed: 0,
  unpaidUsed: 0,
};

const mockRequests: TimeOffRequest[] = [
  {
    id: "req-1",
    employeeId: "emp-001",
    employeeName: "John Doe",
    employeeLoginId: "OIJODO20220001",
    type: "paid",
    startDate: "2026-08-10",
    endDate: "2026-08-11",
    daysCount: 2,
    remarks: "Summer getaway",
    status: "approved",
    reviewerComment: "Enjoy!",
    createdAt: "2026-08-01T10:00:00Z",
    updatedAt: "2026-08-01T10:00:00Z",
  },
  {
    id: "req-2",
    employeeId: "emp-002",
    employeeName: "Jane Smith",
    employeeLoginId: "OIJSM20220002",
    type: "sick",
    startDate: "2026-08-25",
    endDate: "2026-08-25",
    daysCount: 1,
    remarks: "Dentist appointment",
    status: "pending",
    createdAt: "2026-08-22T08:00:00Z",
    updatedAt: "2026-08-22T08:00:00Z",
  },
];

describe("Leave UI Components", () => {
  describe("LeaveStatusBadge", () => {
    it("renders approved status with correct badge", () => {
      render(<LeaveStatusBadge status="approved" />);
      expect(screen.getByText("Approved")).toBeInTheDocument();
    });

    it("renders pending status with correct badge", () => {
      render(<LeaveStatusBadge status="pending" />);
      expect(screen.getByText("Pending Review")).toBeInTheDocument();
    });
  });

  describe("LeaveAllocationCards", () => {
    it("renders available days for paid and sick leave", () => {
      render(<LeaveAllocationCards allocation={mockAllocation} />);
      expect(screen.getByText("22 Days")).toBeInTheDocument();
      expect(screen.getByText("7 Days")).toBeInTheDocument();
      expect(screen.getByText("Paid Time Off (PTO)")).toBeInTheDocument();
      expect(screen.getByText("Sick Time Off")).toBeInTheDocument();
    });
  });

  describe("LeaveHistoryTable", () => {
    it("renders request rows, duration and remarks", () => {
      render(<LeaveHistoryTable requests={mockRequests} showEmployeeColumn={true} />);
      expect(screen.getByText("Summer getaway")).toBeInTheDocument();
      expect(screen.getByText("Dentist appointment")).toBeInTheDocument();
      expect(screen.getByText("2 days")).toBeInTheDocument();
      expect(screen.getByText("1 day")).toBeInTheDocument();
      expect(screen.getByText("John Doe")).toBeInTheDocument();
    });

    it("renders empty state when requests list is empty", () => {
      render(<LeaveHistoryTable requests={[]} emptyTitle="No Requests" emptyDescription="No requests logged" />);
      expect(screen.getByText("No Requests")).toBeInTheDocument();
    });
  });

  describe("LeaveRequestDialog", () => {
    it("renders modal with submit button when open", () => {
      render(<LeaveRequestDialog open={true} onOpenChange={vi.fn()} />);
      expect(screen.getByText("Request Time Off")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /submit request/i })).toBeInTheDocument();
    });
  });

  describe("AdminLeaveReviewDialog", () => {
    it("renders review actions when open with pending request", () => {
      render(
        <AdminLeaveReviewDialog
          request={mockRequests[1]}
          open={true}
          onOpenChange={vi.fn()}
        />
      );
      expect(screen.getByText("Review Time-Off Request")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /approve request/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /reject request/i })).toBeInTheDocument();
    });
  });

  describe("LeaveViews", () => {
    it("filters requests by search input", () => {
      render(
        <LeaveViews
          initialRequests={mockRequests}
          allocation={mockAllocation}
          showEmployeeColumn={true}
        />
      );
      expect(screen.getByText("Summer getaway")).toBeInTheDocument();
      expect(screen.getByText("Dentist appointment")).toBeInTheDocument();

      const searchInput = screen.getByPlaceholderText(/search requests/i);
      fireEvent.change(searchInput, { target: { value: "Dentist" } });

      expect(screen.getByText("Dentist appointment")).toBeInTheDocument();
      expect(screen.queryByText("Summer getaway")).not.toBeInTheDocument();
    });
  });
});
