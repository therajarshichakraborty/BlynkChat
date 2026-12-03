import { getChatListSnapshot } from "@/lib/data/chats";
import { ChatList } from "./chat-list";

type ChatListPaneProps = {
  userId: string;
};

export async function ChatListPane({ userId }: ChatListPaneProps) {
  const snapshot = await getChatListSnapshot(userId);
  return <ChatList initial={snapshot} meId={userId} />;
}
