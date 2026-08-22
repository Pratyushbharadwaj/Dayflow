import { AppNotification } from "@/types";
import { AuthSessionUser } from "@/lib/auth/session";
import { getAllLeaveRequests, getEmployeeLeaveRequests } from "@/lib/repositories/leave";

// In-memory read tracking store for notifications
const READ_NOTIFICATION_IDS = new Set<string>();

/**
 * Dynamically aggregates real-time notifications for a user based on persisted records.
 */
export async function getNotificationsForUser(user: AuthSessionUser): Promise<AppNotification[]> {
  const notifications: AppNotification[] = [];
  const now = new Date().toISOString();

  // 1. Admin/HR Notifications: Pending leave requests requiring action
  if (user.role === "admin" || user.role === "hr") {
    const allLeaves = await getAllLeaveRequests();
    const pendingLeaves = allLeaves.filter((l) => l.status === "pending");

    if (pendingLeaves.length > 0) {
      const notifId = `notif-pending-leaves-${pendingLeaves.length}`;
      notifications.push({
        id: notifId,
        userId: user.id,
        title: "Pending Leave Approvals",
        description: `There are ${pendingLeaves.length} time-off request(s) awaiting administrative review.`,
        type: "warning",
        read: READ_NOTIFICATION_IDS.has(notifId),
        category: "leave",
        actionUrl: "/dashboard/admin/time-off",
        createdAt: pendingLeaves[0].createdAt || now,
      });
    }
  }

  // 2. Employee Notifications: Status of submitted leaves
  const employeeId = user.employeeId || user.id;
  const userLeaves = await getEmployeeLeaveRequests(employeeId);

  userLeaves.forEach((leave) => {
    if (leave.status === "approved" || leave.status === "rejected") {
      const notifId = `notif-leave-${leave.id}-${leave.status}`;
      notifications.push({
        id: notifId,
        userId: user.id,
        title: `Time-Off Request ${leave.status === "approved" ? "Approved" : "Rejected"}`,
        description: `Your ${leave.type.toUpperCase()} request for ${leave.startDate} to ${leave.endDate} was ${leave.status}.${
          leave.reviewerComment ? ` Note: "${leave.reviewerComment}"` : ""
        }`,
        type: leave.status === "approved" ? "success" : "error",
        read: READ_NOTIFICATION_IDS.has(notifId),
        category: "leave",
        actionUrl: user.role === "admin" || user.role === "hr" ? "/dashboard/admin/time-off" : "/dashboard/employee/time-off",
        createdAt: leave.reviewedAt || leave.updatedAt || now,
      });
    }
  });

  // 3. System & Daily Attendance Reminder
  const systemNotifId = `notif-shift-${new Date().toISOString().split("T")[0]}`;
  notifications.push({
    id: systemNotifId,
    userId: user.id,
    title: "Daily Attendance Active",
    description: "Daily shift logging is active. Remember to log your Check In and Check Out.",
    type: "info",
    read: READ_NOTIFICATION_IDS.has(systemNotifId),
    category: "attendance",
    actionUrl: user.role === "admin" || user.role === "hr" ? "/dashboard/admin/attendance" : "/dashboard/employee/attendance",
    createdAt: new Date().toISOString(),
  });

  // Sort by createdAt descending
  return notifications.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Marks a notification as read.
 */
export async function markNotificationRead(notificationId: string): Promise<boolean> {
  READ_NOTIFICATION_IDS.add(notificationId);
  return true;
}

/**
 * Marks all notifications for a user as read.
 */
export async function markAllNotificationsRead(user: AuthSessionUser): Promise<boolean> {
  const notifs = await getNotificationsForUser(user);
  notifs.forEach((n) => READ_NOTIFICATION_IDS.add(n.id));
  return true;
}
