import { describe, it, expect } from "vitest";
import {
  canAccessAdminRoute,
  canAccessEmployeeRoute,
  getDefaultDashboardForRole,
  sanitizeRole,
  isUserRole,
} from "@/lib/auth/permissions";

describe("Permissions & Server-Side Role Boundaries", () => {
  describe("canAccessAdminRoute", () => {
    it("allows admin users access to admin routes", () => {
      expect(canAccessAdminRoute("admin")).toBe(true);
    });

    it("allows HR users access to admin routes", () => {
      expect(canAccessAdminRoute("hr")).toBe(true);
    });

    it("denies employee users access to admin routes", () => {
      expect(canAccessAdminRoute("employee")).toBe(false);
    });

    it("denies unauthenticated / null roles access to admin routes", () => {
      expect(canAccessAdminRoute(null)).toBe(false);
      expect(canAccessAdminRoute(undefined)).toBe(false);
    });
  });

  describe("canAccessEmployeeRoute", () => {
    it("allows employee access to employee routes", () => {
      expect(canAccessEmployeeRoute("employee")).toBe(true);
    });

    it("allows admin and HR access to employee routes", () => {
      expect(canAccessEmployeeRoute("admin")).toBe(true);
      expect(canAccessEmployeeRoute("hr")).toBe(true);
    });

    it("denies unauthenticated / null roles access to employee routes", () => {
      expect(canAccessEmployeeRoute(null)).toBe(false);
      expect(canAccessEmployeeRoute(undefined)).toBe(false);
    });
  });

  describe("getDefaultDashboardForRole", () => {
    it("directs admin to /dashboard/admin", () => {
      expect(getDefaultDashboardForRole("admin")).toBe("/dashboard/admin");
    });

    it("directs HR to /dashboard/admin", () => {
      expect(getDefaultDashboardForRole("hr")).toBe("/dashboard/admin");
    });

    it("directs employee to /dashboard/employee", () => {
      expect(getDefaultDashboardForRole("employee")).toBe("/dashboard/employee");
    });

    it("directs fallback / unauthenticated to /dashboard/employee", () => {
      expect(getDefaultDashboardForRole(null)).toBe("/dashboard/employee");
    });
  });

  describe("sanitizeRole & isUserRole", () => {
    it("identifies valid roles", () => {
      expect(isUserRole("admin")).toBe(true);
      expect(isUserRole("hr")).toBe(true);
      expect(isUserRole("employee")).toBe(true);
      expect(isUserRole("guest")).toBe(false);
    });

    it("sanitizes untrusted role string to default employee role", () => {
      expect(sanitizeRole("super_admin")).toBe("employee");
      expect(sanitizeRole(null)).toBe("employee");
      expect(sanitizeRole("hr")).toBe("hr");
    });
  });
});
