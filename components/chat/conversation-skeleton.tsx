import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";

const bubbles = [
  { outgoing: false, width: "w-64", height: "h-14" },
  { outgoing: true, width: "w-72", height: "h-11" },
  { outgoing: false, width: "w-80", height: "h-20" },
  { outgoing: false, width: "w-44", height: "h-11" },
  { outgoing: true, width: "w-56", height: "h-14" },
];

export function ConversationSkeleton() {
  return (
    <div
      className="flex min-w-0 flex-1 flex-col"
      aria-busy="true"
      aria-label="Loading conversation"
    >
      <div className="flex h-16 items-center gap-3 border-b border-line px-4 md:h-18 md:px-6">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="ml-auto size-10 rounded-md" />
      </div>
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-end gap-3 overflow-hidden px-3 py-5 md:px-6">
        <Skeleton className="mx-auto mb-2 h-6 w-16 rounded-full" />
        {bubbles.map((bubble, index) => (
          <div
            key={index}
            className={cn(
              "flex items-end gap-2.5",
              bubble.outgoing && "justify-end",
            )}
          >
            {bubble.outgoing ? null : (
              <Skeleton className="size-9 shrink-0 rounded-full" />
            )}
            <Skeleton
              className={cn(
                "max-w-[70%] rounded-2xl",
                bubble.width,
                bubble.height,
                bubble.outgoing ? "rounded-br-md" : "rounded-tl-md",
              )}
            />
          </div>
        ))}
      </div>
      <div className="px-3 pt-2 pb-5 md:px-6">
        <Skeleton className="mx-auto h-14 w-full max-w-4xl rounded-2xl" />
      </div>
    </div>
  );
}
