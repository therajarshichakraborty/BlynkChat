import { ChatListSkeleton } from "@/components/chat/chat-list-skeleton";
import { ConversationSkeleton } from "@/components/chat/conversation-skeleton";
import { SplitView } from "@/components/shell/split-view";

export default function ChatLoading() {
  return (
    <SplitView open listLabel="Chat list" list={<ChatListSkeleton />}>
      <ConversationSkeleton />
    </SplitView>
  );
}
