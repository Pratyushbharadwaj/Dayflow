import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { KpiCard } from "@/components/ui/kpi-card";
import { Users } from "lucide-react";

describe("Design System Primitives", () => {
  describe("Select", () => {
    it("renders options and handles value selection", () => {
      render(
        <Select
          placeholder="Choose Department"
          options={[
            { value: "eng", label: "Engineering" },
            { value: "hr", label: "Human Resources" },
          ]}
        />
      );
      expect(screen.getByText("Choose Department")).toBeInTheDocument();
      expect(screen.getByText("Engineering")).toBeInTheDocument();
      expect(screen.getByText("Human Resources")).toBeInTheDocument();
    });
  });

  describe("Table", () => {
    it("renders structured table data", () => {
      render(
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Department</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>John Doe</TableCell>
              <TableCell>Engineering</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      );
      expect(screen.getByText("Employee")).toBeInTheDocument();
      expect(screen.getByText("Engineering")).toBeInTheDocument();
      expect(screen.getByText("John Doe")).toBeInTheDocument();
    });
  });

  describe("Dialog", () => {
    it("renders content when open and triggers onOpenChange on close button click", () => {
      const handleOpenChange = vi.fn();
      const { rerender } = render(
        <Dialog open={false} onOpenChange={handleOpenChange}>
          <DialogHeader>
            <DialogTitle>Confirm Leave</DialogTitle>
          </DialogHeader>
        </Dialog>
      );
      expect(screen.queryByText("Confirm Leave")).not.toBeInTheDocument();

      rerender(
        <Dialog open={true} onOpenChange={handleOpenChange}>
          <DialogHeader>
            <DialogTitle>Confirm Leave</DialogTitle>
            <DialogDescription>Submit your request</DialogDescription>
          </DialogHeader>
          <DialogContent>Dialog Body Content</DialogContent>
        </Dialog>
      );
      expect(screen.getByText("Confirm Leave")).toBeInTheDocument();
      expect(screen.getByText("Dialog Body Content")).toBeInTheDocument();

      const closeButton = screen.getByLabelText(/close dialog/i);
      fireEvent.click(closeButton);
      expect(handleOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe("Drawer", () => {
    it("renders slide-over panel when open", () => {
      const handleOpenChange = vi.fn();
      render(
        <Drawer open={true} onOpenChange={handleOpenChange}>
          <DrawerHeader>
            <DrawerTitle>Navigation Drawer</DrawerTitle>
          </DrawerHeader>
          <DrawerContent>Drawer content area</DrawerContent>
        </Drawer>
      );
      expect(screen.getByText("Navigation Drawer")).toBeInTheDocument();
      expect(screen.getByText("Drawer content area")).toBeInTheDocument();
    });
  });

  describe("Tabs", () => {
    it("switches active tab content on click", () => {
      render(
        <Tabs defaultValue="tab1">
          <TabsList>
            <TabsTrigger value="tab1">Tab 1</TabsTrigger>
            <TabsTrigger value="tab2">Tab 2</TabsTrigger>
          </TabsList>
          <TabsContent value="tab1">Content One</TabsContent>
          <TabsContent value="tab2">Content Two</TabsContent>
        </Tabs>
      );
      expect(screen.getByText("Content One")).toBeInTheDocument();
      expect(screen.queryByText("Content Two")).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole("tab", { name: "Tab 2" }));
      expect(screen.getByText("Content Two")).toBeInTheDocument();
      expect(screen.queryByText("Content One")).not.toBeInTheDocument();
    });
  });

  describe("EmptyState", () => {
    it("renders empty state with title, description, and action button", () => {
      const handleAction = vi.fn();
      render(
        <EmptyState
          title="No records found"
          description="Try changing your search filters."
          actionLabel="Clear Filters"
          onAction={handleAction}
        />
      );
      expect(screen.getByText("No records found")).toBeInTheDocument();
      expect(screen.getByText("Try changing your search filters.")).toBeInTheDocument();
      const button = screen.getByRole("button", { name: /clear filters/i });
      fireEvent.click(button);
      expect(handleAction).toHaveBeenCalled();
    });
  });

  describe("ErrorState", () => {
    it("renders error state with retry action", () => {
      const handleRetry = vi.fn();
      render(
        <ErrorState
          title="Server connection lost"
          message="Could not load attendance data."
          onRetry={handleRetry}
        />
      );
      expect(screen.getByText("Server connection lost")).toBeInTheDocument();
      expect(screen.getByText("Could not load attendance data.")).toBeInTheDocument();
      const retryButton = screen.getByRole("button", { name: /retry/i });
      fireEvent.click(retryButton);
      expect(handleRetry).toHaveBeenCalled();
    });
  });

  describe("KpiCard", () => {
    it("renders title, value, icon, and trend indicator", () => {
      render(
        <KpiCard
          title="Total Headcount"
          value="142"
          icon={Users}
          trend={{ value: "+12%", direction: "up", label: "vs last month" }}
        />
      );
      expect(screen.getByText("Total Headcount")).toBeInTheDocument();
      expect(screen.getByText("142")).toBeInTheDocument();
      expect(screen.getByText("+12%")).toBeInTheDocument();
      expect(screen.getByText("vs last month")).toBeInTheDocument();
    });
  });
});
