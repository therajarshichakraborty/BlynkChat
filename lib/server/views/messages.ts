import "server-only";
import type { Prisma } from "@/prisma/generated/client";
import type { MessageView } from "@/types/message";
import { personSelect, toSender } from "./people";

export const messageInclude = {
  sender: { select: personSelect },
  replyTo: {
    select: {
      id: true,
      body: true,
      deletedAt: true,
      sender: { select: { name: true } },
    },
  },
} satisfies Prisma.MessageInclude;

export type MessageRow = Prisma.MessageGetPayload<{
  include: typeof messageInclude;
}>;

export function toMessageView(row: MessageRow, viewerId: string): MessageView {
  const deleted = row.deletedAt !== null;
  return {
    id: row.id,
    conversationId: row.conversationId,
    clientId: row.senderId === viewerId ? row.clientId : null,
    sender: row.sender ? toSender(row.sender) : null,
    kind: row.kind === "SYSTEM" ? "system" : "text",
    body: deleted ? "" : row.body,
    createdAt: row.createdAt.toISOString(),
    editedAt: row.editedAt?.toISOString() ?? null,
    deleted,
    replyTo: row.replyTo
      ? {
          id: row.replyTo.id,
          author: row.replyTo.sender?.name ?? "Deleted account",
          text: row.replyTo.deletedAt
            ? "This message was deleted"
            : row.replyTo.body,
        }
      : null,
  };
}
