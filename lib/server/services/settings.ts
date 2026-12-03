import "server-only";
import { db } from "../db";

export type NotificationSettings = {
  notifyDirect: boolean;
  notifyGroups: boolean;
};

export async function getNotificationSettings(
  userId: string,
): Promise<NotificationSettings> {
  const settings = await db.userSettings.findUnique({
    where: { userId },
    select: { notifyDirect: true, notifyGroups: true },
  });
  return {
    notifyDirect: settings?.notifyDirect ?? true,
    notifyGroups: settings?.notifyGroups ?? true,
  };
}

export async function updateNotificationSettings(
  userId: string,
  input: NotificationSettings,
): Promise<NotificationSettings> {
  return db.userSettings.upsert({
    where: { userId },
    create: { userId, ...input },
    update: input,
    select: { notifyDirect: true, notifyGroups: true },
  });
}
