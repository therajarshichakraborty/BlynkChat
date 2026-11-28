import { Skeleton } from "@/components/ui/skeleton";

const rows = [
  { title: "w-2/5", preview: "w-4/5" },
  { title: "w-1/2", preview: "w-3/5" },
  { title: "w-1/3", preview: "w-11/12" },
  { title: "w-3/5", preview: "w-2/3" },
  { title: "w-2/5", preview: "w-3/4" },
  { title: "w-1/2", preview: "w-1/2" },
  { title: "w-1/3", preview: "w-4/5" },
];

export function ChatListSkeleton() {
  return (
    <div
      className="flex flex-col px-4 pt-4 md:pt-5"
      aria-busy="true"
      aria-label="Loading chats"
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-24 rounded-lg" />
        <div className="flex gap-1">
          <Skeleton className="size-10 rounded-md" />
          <Skeleton className="size-10 rounded-md" />
        </div>
      </div>
      <Skeleton className="mt-3 h-10 w-full rounded-lg" />
      <div className="mt-3 flex gap-2">
        <Skeleton className="h-8 w-12 rounded-full" />
        <Skeleton className="h-8 w-20 rounded-full" />
        <Skeleton className="h-8 w-18 rounded-full" />
      </div>
      <ul className="-mx-2 mt-3 flex flex-col">
        {rows.map((row, index) => (
          <li
            key={index}
            className="flex items-center gap-3 px-3 py-2.5"
            style={{ opacity: 1 - index * 0.11 }}
          >
            <Skeleton className="size-11 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <Skeleton className={`h-3.5 ${row.title}`} />
                <Skeleton className="h-2.5 w-8" />
              </div>
              <Skeleton className={`h-3 ${row.preview}`} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
