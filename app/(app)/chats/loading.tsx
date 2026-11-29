import { ChatListSkeleton } from "@/components/chat/chat-list-skeleton";
import { SplitView } from "@/components/shell/split-view";
import { Skeleton } from "@/components/ui/skeleton";

export default function ChatsLoading() {
  return (
    <SplitView open={false} listLabel="Chat list" list={<ChatListSkeleton />}>
      <div className="grid flex-1 place-items-center" aria-busy="true">
        <div className="flex flex-col items-center gap-4">
          <Skeleton className="size-16 rounded-2xl" />
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-3.5 w-64" />
        </div>
      </div>
    </SplitView>
  );
}
