import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { GlobalSearch } from "@/components/shell/global-search";
import { NotificationMenu } from "@/components/shell/notification-menu";
import { UserMenu } from "@/components/shell/user-menu";
import { AuthSessionUser } from "@/lib/auth/session";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard/employee",
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/lib/auth/actions", () => ({
  signOutAction: vi.fn(),
}));

const mockEmployeeUser: AuthSessionUser = {
  id: "emp-1",
  email: "employee@company.com",
  role: "employee",
  employeeId: "OIEMP20260001",
  name: "Alex Smith",
  emailConfirmed: true,
};

const mockAdminUser: AuthSessionUser = {
  id: "admin-1",
  email: "admin@company.com",
  role: "admin",
  employeeId: "OIADM20260001",
  name: "Sarah Admin",
  emailConfirmed: true,
};

describe("App Shell Components", () => {
  describe("Sidebar", () => {
    it("renders employee navigation items without admin-only links", () => {
      render(<Sidebar user={mockEmployeeUser} />);
      expect(screen.getByText("Dashboard")).toBeInTheDocument();
      expect(screen.getByText("Attendance")).toBeInTheDocument();
      expect(screen.getByText("Time Off")).toBeInTheDocument();
      expect(screen.getByText("Salary View")).toBeInTheDocument();
      expect(screen.getByText("My Profile")).toBeInTheDocument();
      expect(screen.queryByText("Employees")).not.toBeInTheDocument();
    });

    it("renders admin-only Employees link when user is admin", () => {
      render(<Sidebar user={mockAdminUser} />);
      expect(screen.getByText("Employees")).toBeInTheDocument();
      expect(screen.getByText("Payroll")).toBeInTheDocument();
    });
  });

  describe("GlobalSearch", () => {
    it("handles input typing and clear action", () => {
      const handleSearch = vi.fn();
      render(<GlobalSearch onSearch={handleSearch} />);
      const input = screen.getByLabelText(/global search/i);
      fireEvent.change(input, { target: { value: "John" } });
      expect(handleSearch).toHaveBeenCalledWith("John");

      const clearBtn = screen.getByLabelText(/clear search/i);
      fireEvent.click(clearBtn);
      expect(handleSearch).toHaveBeenCalledWith("");
    });
  });

  describe("NotificationMenu", () => {
    it("opens popover list and clears notifications", () => {
      render(<NotificationMenu />);
      const bellButton = screen.getByLabelText(/notifications/i);
      fireEvent.click(bellButton);
      expect(screen.getByText("Notifications")).toBeInTheDocument();
      expect(screen.getByText("Attendance Check-in")).toBeInTheDocument();

      const markReadBtn = screen.getByText(/mark all read/i);
      fireEvent.click(markReadBtn);
      expect(screen.queryByText(/mark all read/i)).not.toBeInTheDocument();
    });
  });

  describe("UserMenu", () => {
    it("opens dropdown and shows user information and logout option", () => {
      render(<UserMenu user={mockEmployeeUser} />);
      const menuButton = screen.getByLabelText(/user account menu/i);
      fireEvent.click(menuButton);

      expect(screen.getAllByText("Alex Smith").length).toBeGreaterThan(0);
      expect(screen.getByText("employee@company.com")).toBeInTheDocument();
      expect(screen.getByText("My Profile")).toBeInTheDocument();
      expect(screen.getByText("Log Out")).toBeInTheDocument();
    });
  });

  describe("Topbar", () => {
    it("renders search, notifications, and user menu", () => {
      render(<Topbar user={mockEmployeeUser} />);
      expect(screen.getByLabelText(/global search/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/notifications/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/user account menu/i)).toBeInTheDocument();
    });
  });
});
