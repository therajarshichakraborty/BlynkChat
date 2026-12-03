import "server-only";
import { db } from "../db";
import { sendPush, type PushTarget } from "../push/send";
import { vapidPublicKey } from "../push/vapid";

export type PushSubscriptionInput = {
  endpoint: string;
  p256dh: string;
  auth: string;
  userAgent?: string;
};

export type PushNotice = {
  title: string;
  body: string;
  url: string;
  tag: string;
  icon?: string | null;
};

const previewLength = 140;

export function pushPublicKey() {
  return vapidPublicKey();
}

export async function savePushSubscription(
  userId: string,
  input: PushSubscriptionInput,
) {
  await db.pushSubscription.upsert({
    where: { endpoint: input.endpoint },
    create: { ...input, userId },
    update: {
      userId,
      p256dh: input.p256dh,
      auth: input.auth,
      userAgent: input.userAgent,
    },
  });
  return { subscribed: true };
}

export async function removePushSubscription(userId: string, endpoint: string) {
  await db.pushSubscription.deleteMany({ where: { userId, endpoint } });
  return { subscribed: false };
}

export function oneLine(text: string) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > previewLength
    ? `${flat.slice(0, previewLength - 1)}…`
    : flat;
}

export async function pushToUsers(userIds: string[], notice: PushNotice) {
  if (userIds.length === 0) return;
  const targets = await db.pushSubscription.findMany({
    where: { userId: { in: userIds } },
    select: { id: true, endpoint: true, p256dh: true, auth: true },
  });
  const outcomes = await Promise.all(
    targets.map(async (target) => ({
      id: target.id,
      outcome: await sendPush(target satisfies PushTarget, notice),
    })),
  );
  const gone = outcomes
    .filter((item) => item.outcome === "gone")
    .map((item) => item.id);
  if (gone.length > 0)
    await db.pushSubscription.deleteMany({ where: { id: { in: gone } } });
}

export async function notifyNewMessage(senderId: string, messageId: string) {
  const message = await db.message.findUnique({
    where: { id: messageId },
    select: {
      body: true,
      kind: true,
      deletedAt: true,
      storyId: true,
      sender: { select: { name: true, image: true } },
      conversation: {
        select: {
          id: true,
          type: true,
          title: true,
          image: true,
          members: {
            where: {
              leftAt: null,
              userId: { not: senderId },
              OR: [{ mutedUntil: null }, { mutedUntil: { lt: new Date() } }],
              user: {
                blocksMade: { none: { blockedId: senderId } },
                blocksReceived: { none: { blockerId: senderId } },
                pushSubscriptions: { some: {} },
              },
            },
            select: {
              userId: true,
              user: {
                select: {
                  settings: {
                    select: { notifyDirect: true, notifyGroups: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
  if (!message || message.deletedAt || message.kind === "SYSTEM") return;
  const { conversation } = message;
  const direct = conversation.type === "DIRECT";
  const recipients = conversation.members
    .filter((member) => {
      const settings = member.user.settings;
      return direct
        ? (settings?.notifyDirect ?? true)
        : (settings?.notifyGroups ?? true);
    })
    .map((member) => member.userId);
  const senderName = message.sender?.name ?? "Someone";
  const text = message.storyId
    ? `Replied to your story: ${oneLine(message.body)}`
    : oneLine(message.body);
  await pushToUsers(recipients, {
    title: direct
      ? `${senderName} messaged you`
      : (conversation.title ?? "Group"),
    body: direct ? text : `${senderName}: ${text}`,
    url: `/chats/${conversation.id}`,
    tag: `chat-${conversation.id}`,
    icon: direct ? message.sender?.image : conversation.image,
  });
}
