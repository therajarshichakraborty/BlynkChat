import { z } from "zod";

const base64Url = z
  .string()
  .trim()
  .min(16)
  .max(256)
  .regex(/^[A-Za-z0-9_-]+=*$/, "Invalid key.");

export const pushSubscriptionSchema = z.object({
  endpoint: z
    .url({ protocol: /^https$/ })
    .max(2048, "That push endpoint is too long."),
  p256dh: base64Url,
  auth: base64Url,
  userAgent: z.string().trim().max(300).optional(),
});

export const pushEndpointSchema = z.object({
  endpoint: z.url({ protocol: /^https$/ }).max(2048),
});

export const notificationSettingsSchema = z.object({
  notifyDirect: z.boolean(),
  notifyGroups: z.boolean(),
});

export type PushSubscriptionValues = z.input<typeof pushSubscriptionSchema>;
export type NotificationSettingsValues = z.input<
  typeof notificationSettingsSchema
>;
