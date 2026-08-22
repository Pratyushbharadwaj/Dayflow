import { UserRole } from "@/types";

export function isUserRole(value: unknown): value is UserRole {
  return value === "admin" || value === "hr" || value === "employee";
}

export function sanitizeRole(role: unknown, defaultRole: UserRole = "employee"): UserRole {
  if (isUserRole(role)) {
    return role;
  }
  return defaultRole;
}

export function canAccessAdminRoute(role: UserRole | null | undefined): boolean {
  if (!role) return false;
  return role === "admin" || role === "hr";
}

export function canAccessEmployeeRoute(role: UserRole | null | undefined): boolean {
  if (!role) return false;
  return role === "employee" || role === "hr" || role === "admin";
}

export function getDefaultDashboardForRole(role: UserRole | null | undefined): string {
  if (canAccessAdminRoute(role)) {
    return "/dashboard/admin";
  }
  return "/dashboard/employee";
}
