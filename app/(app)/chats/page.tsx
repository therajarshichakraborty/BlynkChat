import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatListPane } from "@/components/chat/chat-list-pane";
import { ChatListSkeleton } from "@/components/chat/chat-list-skeleton";
import { MessageCircleIcon } from "@/components/icons/message-circle-icon";
import { SplitView } from "@/components/shell/split-view";
import { EmptyState } from "@/components/ui/empty-state";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = {
  title: "Chats",
  description: "Your conversations and groups.",
};

type ChatsPageProps = {
  searchParams: Promise<{ filter?: string; q?: string }>;
};

export default async function ChatsPage({ searchParams }: ChatsPageProps) {
  const user = await requireUser();
  const { filter, q } = await searchParams;

  return (
    <SplitView
      open={false}
      listLabel="Chat list"
      list={
        <Suspense fallback={<ChatListSkeleton />}>
          <ChatListPane
            userId={user.id}
            filter={filter}
            query={q}
            activeId={null}
          />
        </Suspense>
      }
    >
      <main
        id="main"
        className="relative isolate grid flex-1 place-items-center overflow-hidden before:absolute before:inset-0 before:-z-10 before:bg-[radial-gradient(ellipse_60%_50%_at_50%_42%,var(--hero-fade),transparent_70%)] after:absolute after:inset-0 after:-z-10 after:bg-[radial-gradient(var(--line-strong)_1px,transparent_1px)] after:[mask-image:radial-gradient(ellipse_55%_45%_at_50%_45%,black,transparent)] after:bg-size-[22px_22px]"
      >
        <EmptyState
          icon={<MessageCircleIcon size={24} />}
          title="Pick a conversation"
          description="Choose a chat from the list, or search for someone to start a new one."
        />
      </main>
    </SplitView>
  );
}
