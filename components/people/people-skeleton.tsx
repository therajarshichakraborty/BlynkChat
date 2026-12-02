import { Skeleton } from "@/components/ui/skeleton";

const rows = ["w-2/5", "w-1/2", "w-1/3", "w-3/5", "w-2/5", "w-1/2"];

export function PeopleSkeleton() {
  return (
    <div
      className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 md:px-8 md:py-10"
      aria-busy="true"
      aria-label="Loading people"
    >
      <Skeleton className="h-9 w-32 rounded-lg" />
      <Skeleton className="h-10 w-full rounded-lg" />
      <div className="flex flex-col gap-1">
        {rows.map((width, index) => (
          <div key={index} className="flex items-center gap-3 px-3 py-2.5">
            <Skeleton className="size-11 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className={`h-4 rounded ${width}`} />
              <Skeleton className="h-3 w-1/4 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
