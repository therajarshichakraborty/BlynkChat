import { Skeleton, stagger } from "@/components/ui/skeleton";

const rows = [
  { title: "w-2/5", preview: "w-4/5", badge: true },
  { title: "w-1/2", preview: "w-3/5", badge: false },
  { title: "w-1/3", preview: "w-11/12", badge: true },
  { title: "w-3/5", preview: "w-2/3", badge: false },
  { title: "w-2/5", preview: "w-3/4", badge: false },
  { title: "w-1/2", preview: "w-1/2", badge: false },
  { title: "w-1/3", preview: "w-4/5", badge: false },
  { title: "w-2/5", preview: "w-2/3", badge: false },
];

export function ChatListSkeleton() {
  return (
    <div
      className="skeleton-stage flex min-h-0 flex-1 flex-col overflow-hidden px-4 pt-4 md:pt-5"
      aria-busy="true"
      aria-label="Loading chats"
    >
      <div className="flex items-center justify-between" style={stagger(0)}>
        <Skeleton className="h-8 w-24 rounded-lg" />
        <div className="flex gap-1">
          <Skeleton className="size-10 rounded-md" />
          <Skeleton className="size-10 rounded-md" />
        </div>
      </div>
      <Skeleton className="mt-3 h-10 w-full rounded-lg" />
      <div className="mt-3 flex gap-2" style={stagger(1)}>
        <Skeleton className="h-8 w-12 rounded-full" />
        <Skeleton className="h-8 w-20 rounded-full" />
        <Skeleton className="h-8 w-18 rounded-full" />
      </div>
      <div className="mt-4 flex gap-3.5 pb-1" style={stagger(2)}>
        {[0, 1, 2, 3, 4].map((item) => (
          <div key={item} className="flex flex-col items-center gap-1.5">
            <Skeleton className="size-15 rounded-full" />
            <Skeleton className="h-2.5 w-11" />
          </div>
        ))}
      </div>
      <ul className="-mx-2 mt-2 flex flex-col" style={stagger(3)}>
        {rows.map((row, index) => (
          <li
            key={index}
            className="flex items-center gap-3 px-3 py-2.5"
            style={{ opacity: 1 - index * 0.1 }}
          >
            <Skeleton className="size-11 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <Skeleton className={`h-3.5 ${row.title}`} />
                <Skeleton className="h-2.5 w-8" />
              </div>
              <div className="flex items-center justify-between gap-3">
                <Skeleton className={`h-3 ${row.preview}`} />
                {row.badge ? (
                  <Skeleton className="size-4.5 shrink-0 rounded-full" />
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
