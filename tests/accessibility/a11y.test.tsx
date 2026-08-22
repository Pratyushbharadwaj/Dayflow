import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Drawer, DrawerHeader, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Clock } from "lucide-react";

describe("Phase 9 Accessibility (A11y) Audit", () => {
  describe("Dialog Component A11y", () => {
    it("renders with dialog role, modal attribute, and accessible title", () => {
      const handleClose = vi.fn();
      render(
        <Dialog open={true} onOpenChange={handleClose}>
          <DialogHeader>
            <DialogTitle>Edit Profile Information</DialogTitle>
            <DialogDescription>Make changes to your personal details.</DialogDescription>
          </DialogHeader>
          <p>Dialog body content</p>
        </Dialog>
      );

      const dialogElement = screen.getByRole("dialog");
      expect(dialogElement).toBeInTheDocument();
      expect(dialogElement).toHaveAttribute("aria-modal", "true");
      expect(screen.getByText("Edit Profile Information")).toBeInTheDocument();
      expect(screen.getByLabelText("Close dialog")).toBeInTheDocument();
    });

    it("closes on Escape key press", () => {
      const handleClose = vi.fn();
      render(
        <Dialog open={true} onOpenChange={handleClose}>
          <DialogTitle>Modal Dialog</DialogTitle>
        </Dialog>
      );

      fireEvent.keyDown(document, { key: "Escape" });
      expect(handleClose).toHaveBeenCalledWith(false);
    });
  });

  describe("Drawer Component A11y", () => {
    it("renders with dialog role and handles keyboard dismissal", () => {
      const handleClose = vi.fn();
      render(
        <Drawer open={true} onOpenChange={handleClose}>
          <DrawerHeader>
            <DrawerTitle>Navigation Drawer</DrawerTitle>
            <DrawerDescription>Drawer quick links</DrawerDescription>
          </DrawerHeader>
          <p>Drawer content</p>
        </Drawer>
      );

      const drawerElement = screen.getByRole("dialog");
      expect(drawerElement).toBeInTheDocument();
      expect(drawerElement).toHaveAttribute("aria-modal", "true");
      expect(screen.getByLabelText("Close drawer")).toBeInTheDocument();

      fireEvent.keyDown(document, { key: "Escape" });
      expect(handleClose).toHaveBeenCalledWith(false);
    });
  });

  describe("Tabs Component A11y", () => {
    it("supports tablist, tab, and tabpanel semantic hierarchy", () => {
      render(
        <Tabs defaultValue="attendance">
          <TabsList>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="salary">Salary Structure</TabsTrigger>
          </TabsList>
          <TabsContent value="attendance">Attendance panel details</TabsContent>
          <TabsContent value="salary">Salary panel details</TabsContent>
        </Tabs>
      );

      const tablist = screen.getByRole("tablist");
      expect(tablist).toBeInTheDocument();

      const attendanceTab = screen.getByRole("tab", { name: "Attendance" });
      const salaryTab = screen.getByRole("tab", { name: "Salary Structure" });

      expect(attendanceTab).toHaveAttribute("aria-selected", "true");
      expect(salaryTab).toHaveAttribute("aria-selected", "false");
      expect(screen.getByRole("tabpanel")).toHaveTextContent("Attendance panel details");

      fireEvent.click(salaryTab);
      expect(attendanceTab).toHaveAttribute("aria-selected", "false");
      expect(salaryTab).toHaveAttribute("aria-selected", "true");
      expect(screen.getByRole("tabpanel")).toHaveTextContent("Salary panel details");
    });
  });

  describe("EmptyState & ErrorState A11y", () => {
    it("renders EmptyState with accessible semantics and action triggers", () => {
      const onAction = vi.fn();
      render(
        <EmptyState
          icon={Clock}
          title="No attendance records"
          description="Your shift logs will appear here once recorded."
          actionLabel="Check In Now"
          onAction={onAction}
        />
      );

      expect(screen.getByText("No attendance records")).toBeInTheDocument();
      const actionButton = screen.getByRole("button", { name: "Check In Now" });
      fireEvent.click(actionButton);
      expect(onAction).toHaveBeenCalledTimes(1);
    });

    it("renders ErrorState with alert role for screen readers", () => {
      render(
        <ErrorState
          title="Failed to load compensation"
          message="Network timeout while fetching salary details."
        />
      );

      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(screen.getByText("Failed to load compensation")).toBeInTheDocument();
    });
  });

  describe("Table Semantic Hierarchy", () => {
    it("renders table with proper header, row, and cell hierarchy", () => {
      render(
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>John Doe</TableCell>
              <TableCell>Present</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      );

      expect(screen.getByRole("table")).toBeInTheDocument();
      expect(screen.getAllByRole("columnheader").length).toBe(2);
      expect(screen.getAllByRole("cell").length).toBe(2);
    });
  });
});
