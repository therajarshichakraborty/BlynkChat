import type { ReactNode } from "react";
import { Suspense } from "react";
import { ChatListPane } from "@/components/chat/chat-list-pane";
import { ChatListSkeleton } from "@/components/chat/chat-list-skeleton";
import { ChatsSplit } from "@/components/chat/chats-split";
import { requireUser } from "@/lib/server/session";

export default async function ChatsLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireUser();

  return (
    <ChatsSplit
      list={
        <Suspense fallback={<ChatListSkeleton />}>
          <ChatListPane userId={user.id} />
        </Suspense>
      }
    >
      {children}
    </ChatsSplit>
  );
}
