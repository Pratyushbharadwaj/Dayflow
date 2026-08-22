import { describe, it, expect, vi } from "vitest";
import {
  fetchUserNotifications,
  markNotificationAsRead,
  markAllUserNotificationsAsRead,
} from "@/lib/notification/service";
import { AuthSessionUser } from "@/lib/auth/session";

const employeeUser: AuthSessionUser = {
  id: "emp-001",
  email: "john.doe@company.com",
  role: "employee",
  employeeId: "emp-001",
  name: "John Doe",
  emailConfirmed: true,
};

const adminUser: AuthSessionUser = {
  id: "adm-001",
  email: "sarah.jenkins@company.com",
  role: "admin",
  employeeId: "adm-001",
  name: "Sarah Jenkins",
  emailConfirmed: true,
};

describe("Notifications System", () => {
  it("fetches dynamic notifications for employee", async () => {
    const res = await fetchUserNotifications(employeeUser);
    expect(res.success).toBe(true);
    expect(Array.isArray(res.data)).toBe(true);
    expect(res.data!.length).toBeGreaterThan(0);
  });

  it("fetches pending leave review notifications for admin", async () => {
    const res = await fetchUserNotifications(adminUser);
    expect(res.success).toBe(true);
    expect(Array.isArray(res.data)).toBe(true);
  });

  it("marks a notification as read", async () => {
    const res = await fetchUserNotifications(employeeUser);
    const firstNotif = res.data![0];

    const markRes = await markNotificationAsRead(employeeUser, firstNotif.id);
    expect(markRes.success).toBe(true);
  });

  it("marks all notifications as read", async () => {
    const res = await markAllUserNotificationsAsRead(employeeUser);
    expect(res.success).toBe(true);
  });
});
