"use server";

import { runAction } from "@/lib/server/action";
import {
  getOrCreateDirect,
  listConversations,
  totalUnread,
} from "@/lib/server/services/conversations";
import { listAccounts, searchPeople } from "@/lib/server/services/users";
import { z } from "zod";
import { idSchema } from "@/lib/validation/common";
import { chatListSchema } from "@/lib/validation/chats";
import type { ChatFilter } from "@/types/conversation";

export async function loadChatList(input: {
  filter: ChatFilter;
  query: string;
}) {
  return runAction(chatListSchema, input, async (userId, data) => {
    const [chats, unread, people] = await Promise.all([
      listConversations(userId, { filter: data.filter, query: data.query }),
      totalUnread(userId),
      searchPeople(userId, data.query),
    ]);
    const chattedWith = new Set(chats.map((chat) => chat.peerId));
    return {
      chats,
      unread,
      people: people.filter((person) => !chattedWith.has(person.id)),
    };
  });
}

export async function loadAccounts() {
  return runAction(z.object({}), {}, (userId) => listAccounts(userId));
}

export async function startDirectChat(input: { userId: string }) {
  return runAction(
    z.object({ userId: idSchema }),
    input,
    async (userId, data) => ({
      id: await getOrCreateDirect(userId, data.userId),
    }),
  );
}
