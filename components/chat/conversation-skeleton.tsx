import { Skeleton, stagger } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";

const bubbles = [
  { outgoing: false, lines: ["w-48", "w-36"] },
  { outgoing: true, lines: ["w-56"] },
  { outgoing: false, lines: ["w-64", "w-52", "w-28"] },
  { outgoing: false, lines: ["w-32"] },
  { outgoing: true, lines: ["w-60", "w-40"] },
  { outgoing: true, lines: ["w-24"] },
];

export function ConversationSkeleton() {
  return (
    <div
      className="skeleton-stage flex min-w-0 flex-1 flex-col"
      aria-busy="true"
      aria-label="Loading conversation"
    >
      <div
        className="flex h-16 items-center gap-3 border-b border-line px-4 md:h-18 md:px-6"
        style={stagger(0)}
      >
        <Skeleton className="size-9 rounded-md md:hidden" />
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-20" />
        </div>
        <div className="ml-auto flex gap-1">
          <Skeleton className="size-10 rounded-md max-sm:hidden" />
          <Skeleton className="size-10 rounded-md" />
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-end gap-3 overflow-hidden px-3 py-5 md:px-6">
        <Skeleton className="mx-auto mb-2 h-6 w-20 rounded-full" />
        {bubbles.map((bubble, index) => (
          <div
            key={index}
            style={stagger(index + 1)}
            className={cn(
              "flex items-end gap-2.5",
              bubble.outgoing && "justify-end",
            )}
          >
            {bubble.outgoing ? null : (
              <Skeleton className="size-9 shrink-0 rounded-full" />
            )}
            <div
              className={cn(
                "flex max-w-[75%] flex-col gap-2 rounded-2xl px-4 py-3",
                bubble.outgoing
                  ? "items-end rounded-br-md bg-bubble-out/12"
                  : "rounded-tl-md bg-bubble",
              )}
            >
              {bubble.lines.map((width, line) => (
                <Skeleton
                  key={line}
                  className={cn(
                    "h-3 max-w-full",
                    width,
                    bubble.outgoing && "bg-bubble-out/18",
                  )}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="px-3 pt-2 pb-5 md:px-6" style={stagger(8)}>
        <div className="mx-auto flex h-14 w-full max-w-4xl items-center gap-2 rounded-2xl border border-line bg-card px-2.5 shadow-xs">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="ml-auto size-10 rounded-full" />
        </div>
      </div>
    </div>
  );
}
