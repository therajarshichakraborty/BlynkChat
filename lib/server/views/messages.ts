import "server-only";
import type { Prisma } from "@/prisma/generated/client";
import type { MessageView } from "@/types/message";
import type { StoryFont, StoryGradient } from "@/types/story";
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
  story: {
    select: {
      id: true,
      body: true,
      gradient: true,
      font: true,
      expiresAt: true,
      author: { select: { name: true } },
    },
  },
} satisfies Prisma.MessageInclude;

export type MessageRow = Prisma.MessageGetPayload<{
  include: typeof messageInclude;
}>;

function storyReply(story: MessageRow["story"]): MessageView["story"] {
  if (!story) return null;
  const available = story.expiresAt > new Date();
  return {
    id: story.id,
    author: story.author.name,
    text: available ? story.body : "",
    gradient: story.gradient.toLowerCase() as StoryGradient,
    font: story.font.toLowerCase() as StoryFont,
    available,
  };
}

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
    story: deleted ? null : storyReply(row.story),
  };
}
