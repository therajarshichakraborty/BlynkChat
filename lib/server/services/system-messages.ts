import "server-only";
import { randomBytes } from "node:crypto";
import type { Prisma } from "@/prisma/generated/client";
import { firstName } from "@/lib/utils/messages";
import { publish, toConversation, toUsers } from "../realtime/publish";

type Tx = Prisma.TransactionClient;

export async function names(tx: Tx, userIds: string[]) {
  const users = await tx.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, name: true },
  });
  const byId = new Map(users.map((user) => [user.id, firstName(user.name)]));
  return userIds.map((id) => byId.get(id) ?? "Someone");
}

export function joinNames(list: string[]) {
  if (list.length <= 1) return list[0] ?? "";
  return `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`;
}

export async function addSystemMessage(
  tx: Tx,
  conversationId: string,
  actorId: string | null,
  body: string,
  data: Prisma.InputJsonValue,
) {
  const now = new Date();
  const message = await tx.message.create({
    data: {
      conversationId,
      senderId: actorId,
      clientId: `system-${now.getTime()}-${randomBytes(4).toString("hex")}`,
      kind: "SYSTEM",
      body,
      systemData: data,
      createdAt: now,
    },
    select: { id: true },
  });
  await tx.conversation.update({
    where: { id: conversationId },
    data: { lastMessageAt: now },
  });
  return message.id;
}

export async function announce(
  conversationId: string,
  messageIds: string[],
  extraUsers: string[] = [],
) {
  for (const messageId of messageIds) {
    await publish(
      "message.created",
      { conversationId, messageId, senderId: null },
      toConversation(conversationId),
    );
  }
  await publish(
    "member.changed",
    { conversationId, userId: "" },
    toConversation(conversationId),
  );
  if (extraUsers.length > 0)
    await publish(
      "member.changed",
      { conversationId, userId: "" },
      toUsers(extraUsers),
    );
}
