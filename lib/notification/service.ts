import { AuthSessionUser } from "@/lib/auth/session";
import {
  getNotificationsForUser,
  markNotificationRead,
  markAllNotificationsRead,
} from "@/lib/repositories/notification";
import { AppNotification } from "@/types";

export interface NotificationServiceResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function fetchUserNotifications(
  caller: AuthSessionUser
): Promise<NotificationServiceResult<AppNotification[]>> {
  try {
    const notifications = await getNotificationsForUser(caller);
    return { success: true, data: notifications };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load notifications.";
    return { success: false, error: message };
  }
}

export async function markNotificationAsRead(
  caller: AuthSessionUser,
  notificationId: string
): Promise<NotificationServiceResult<boolean>> {
  try {
    await markNotificationRead(notificationId);
    return { success: true, data: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update notification.";
    return { success: false, error: message };
  }
}

export async function markAllUserNotificationsAsRead(
  caller: AuthSessionUser
): Promise<NotificationServiceResult<boolean>> {
  try {
    await markAllNotificationsRead(caller);
    return { success: true, data: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update notifications.";
    return { success: false, error: message };
  }
}
