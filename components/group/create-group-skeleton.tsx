import { Skeleton, stagger } from "@/components/ui/skeleton";

export function CreateGroupSkeleton() {
  return (
    <div
      className="skeleton-stage flex flex-col"
      aria-busy="true"
      aria-label="Loading group setup"
    >
      <div
        className="flex items-center gap-2 px-4 pt-4 pb-3 md:px-5"
        style={stagger(0)}
      >
        <span className="size-10" />
        <div className="flex flex-1 flex-col items-center gap-1.5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="size-10 rounded-md" />
      </div>
      <div className="flex gap-1.5 px-6 pb-5" style={stagger(1)}>
        <Skeleton className="h-1 flex-1 rounded-full" />
        <Skeleton className="h-1 flex-1 rounded-full opacity-60" />
        <Skeleton className="h-1 flex-1 rounded-full opacity-60" />
      </div>
      <div
        className="flex flex-col items-center gap-3 px-6 pb-6"
        style={stagger(2)}
      >
        <Skeleton className="size-22 rounded-[24px]" />
        <Skeleton className="h-3 w-24" />
      </div>
      <div className="flex flex-col gap-4 px-6 pb-6" style={stagger(3)}>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-22 w-full rounded-lg" />
        </div>
      </div>
      <div
        className="flex justify-end gap-2 border-t border-line px-6 py-4"
        style={stagger(4)}
      >
        <Skeleton className="h-10 w-24 rounded-full" />
      </div>
    </div>
  );
}
