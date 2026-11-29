import { getChatList, getUnreadTotal } from "@/lib/data/chats";
import { findPeople } from "@/lib/data/users";
import { parseChatFilter } from "@/lib/utils/chat-filters";
import { ChatList } from "./chat-list";

type ChatListPaneProps = {
  userId: string;
  filter?: string;
  query?: string;
  activeId: string | null;
};

export async function ChatListPane({
  userId,
  filter: rawFilter,
  query = "",
  activeId,
}: ChatListPaneProps) {
  const filter = parseChatFilter(rawFilter);
  const [chats, unreadCount, people] = await Promise.all([
    getChatList(userId, filter, query),
    getUnreadTotal(userId),
    findPeople(userId, query),
  ]);
  const chattedWith = new Set(chats.map((chat) => chat.peerId));

  return (
    <ChatList
      key={`${filter}:${query}`}
      chats={chats}
      people={people.filter((person) => !chattedWith.has(person.id))}
      filter={filter}
      query={query}
      unreadCount={unreadCount}
      activeId={activeId}
      meId={userId}
    />
  );
}
