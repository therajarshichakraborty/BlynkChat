import "server-only";
import { pushPublicKey } from "@/lib/server/services/push";
import {
  getNotificationSettings,
  type NotificationSettings,
} from "@/lib/server/services/settings";

export function getPushPublicKey(): string {
  return pushPublicKey();
}

export function getNotificationPreferences(
  userId: string,
): Promise<NotificationSettings> {
  return getNotificationSettings(userId);
}
