"use server";

import { getCurrentUser } from "@/lib/auth/session";
import {
  fetchUserNotifications,
  markNotificationAsRead,
  markAllUserNotificationsAsRead,
  NotificationServiceResult,
} from "./service";
import { AppNotification } from "@/types";

export async function fetchNotificationsAction(): Promise<
  NotificationServiceResult<AppNotification[]>
> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Unauthorized session." };
  }
  return fetchUserNotifications(user);
}

export async function markNotificationReadAction(
  notificationId: string
): Promise<NotificationServiceResult<boolean>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Unauthorized session." };
  }
  return markNotificationAsRead(user, notificationId);
}

export async function markAllNotificationsReadAction(): Promise<
  NotificationServiceResult<boolean>
> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Unauthorized session." };
  }
  return markAllUserNotificationsAsRead(user);
}
