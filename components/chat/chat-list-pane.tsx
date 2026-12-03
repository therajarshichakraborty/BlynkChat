import { getChatListSnapshot } from "@/lib/data/chats";
import { getStoryTray } from "@/lib/data/stories";
import { getProfile } from "@/lib/data/users";
import { ChatList } from "./chat-list";

type ChatListPaneProps = {
  userId: string;
};

export async function ChatListPane({ userId }: ChatListPaneProps) {
  const [snapshot, stories, me] = await Promise.all([
    getChatListSnapshot(userId),
    getStoryTray(userId),
    getProfile(userId),
  ]);
  return (
    <ChatList initial={snapshot} meId={userId} stories={stories} me={me} />
  );
}
