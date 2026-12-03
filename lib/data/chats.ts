import "server-only";
import { cache } from "react";
import { ServiceError } from "@/lib/server/errors";
import {
  getConversationDetails,
  getConversationView,
  listConversations,
  totalUnread,
} from "@/lib/server/services/conversations";
import { listMessages } from "@/lib/server/services/messages";
import type {
  ChatSummary,
  ConversationDetails,
  ConversationView,
} from "@/types/conversation";
import type { PersonView } from "@/types/conversation";
import type { MessagePage } from "@/types/message";

async function orNull<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    if (error instanceof ServiceError && error.code === "NOT_FOUND")
      return null;
    throw error;
  }
}

export type ChatListSnapshot = {
  chats: ChatSummary[];
  unread: number;
  people: PersonView[];
  loadedAt: number;
};

export async function getChatListSnapshot(
  userId: string,
): Promise<ChatListSnapshot> {
  const [chats, unread] = await Promise.all([
    listConversations(userId, { filter: "all", query: "" }),
    totalUnread(userId),
  ]);
  return { chats, unread, people: [], loadedAt: Date.now() };
}

export function getUnreadTotal(userId: string): Promise<number> {
  return totalUnread(userId);
}

export const getConversation = cache(
  (userId: string, conversationId: string): Promise<ConversationView | null> =>
    orNull(() => getConversationView(userId, conversationId)),
);

export function findMessagePage(
  userId: string,
  conversationId: string,
): Promise<(MessagePage & { loadedAt: number }) | null> {
  return orNull(async () => ({
    ...(await listMessages(userId, conversationId)),
    loadedAt: Date.now(),
  }));
}

export function findConversationInfo(
  userId: string,
  conversationId: string,
): Promise<ConversationDetails | null> {
  return orNull(() => getConversationDetails(userId, conversationId));
}
