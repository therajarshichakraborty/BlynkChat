"use server";

import { runAction } from "@/lib/server/action";
import {
  removePushSubscription,
  savePushSubscription,
} from "@/lib/server/services/push";
import { updateNotificationSettings } from "@/lib/server/services/settings";
import {
  notificationSettingsSchema,
  pushEndpointSchema,
  pushSubscriptionSchema,
  type NotificationSettingsValues,
  type PushSubscriptionValues,
} from "@/lib/validation/push";

export async function subscribeToPush(input: PushSubscriptionValues) {
  return runAction(pushSubscriptionSchema, input, (userId, data) =>
    savePushSubscription(userId, data),
  );
}

export async function unsubscribeFromPush(input: { endpoint: string }) {
  return runAction(pushEndpointSchema, input, (userId, data) =>
    removePushSubscription(userId, data.endpoint),
  );
}

export async function saveNotificationSettings(
  input: NotificationSettingsValues,
) {
  return runAction(notificationSettingsSchema, input, (userId, data) =>
    updateNotificationSettings(userId, data),
  );
}
