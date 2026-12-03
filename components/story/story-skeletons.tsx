import { Skeleton, stagger } from "@/components/ui/skeleton";

export function StoryListSkeleton() {
  return (
    <div
      className="skeleton-stage flex min-h-0 flex-1 flex-col"
      aria-busy="true"
      aria-label="Loading stories"
    >
      <div className="flex flex-col gap-4 px-4 pt-4 pb-3 md:pt-5">
        <div className="flex items-center gap-2" style={stagger(0)}>
          <Skeleton className="h-8 w-28 rounded-lg" />
          <Skeleton className="ml-auto size-10 rounded-full" />
        </div>
        <div
          className="flex items-center gap-3.5 rounded-2xl border border-line p-3"
          style={stagger(1)}
        >
          <Skeleton className="size-[54px] rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-40 max-w-full" />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-1 px-2">
        <Skeleton className="mx-3 mt-2 mb-1 h-2.5 w-14" />
        {[0, 1, 2, 3, 4].map((row) => (
          <div
            key={row}
            className="flex items-center gap-3.5 px-2.5 py-2"
            style={stagger(row + 2)}
          >
            <Skeleton className="size-[54px] rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StoryStageSkeleton() {
  return (
    <div
      className="flex min-w-0 flex-1 flex-col bg-[#0b0b0d] max-md:fixed max-md:inset-0 max-md:z-50 md:bg-transparent"
      aria-busy="true"
      aria-label="Loading story"
    >
      <div className="hidden items-center gap-3 px-6 pt-5 pb-3 md:flex">
        <Skeleton className="size-9 rounded-full" />
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-2.5 w-16" />
        </div>
        <Skeleton className="ml-auto size-10 rounded-full" />
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center md:px-6 md:pb-6">
        <div className="relative flex h-full w-full flex-col overflow-hidden bg-linear-to-br from-[#26262c] via-[#18181c] to-[#0e0e11] md:w-auto md:aspect-[9/16] md:rounded-[24px] md:from-raised md:via-surface md:to-raised md:ring-1 md:ring-line">
          <div className="flex gap-1 px-3 pt-3">
            {[0, 1, 2].map((bar) => (
              <span
                key={bar}
                className="h-[2.5px] flex-1 rounded-full bg-white/15 md:bg-fg/10"
              />
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2.5 px-3 md:hidden">
            <span className="size-9 animate-pulse rounded-full bg-white/12" />
            <div className="flex flex-col gap-1.5">
              <span className="h-3.5 w-28 animate-pulse rounded bg-white/12" />
              <span className="h-2.5 w-12 animate-pulse rounded bg-white/10" />
            </div>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-10">
            <span className="h-6 w-4/5 animate-pulse rounded-lg bg-white/10 md:bg-fg/8" />
            <span className="h-6 w-3/5 animate-pulse rounded-lg bg-white/10 md:bg-fg/8" />
            <span className="h-6 w-2/5 animate-pulse rounded-lg bg-white/10 md:bg-fg/8" />
          </div>
          <div className="flex items-center gap-2 px-3 pb-4 md:hidden">
            <span className="h-11 flex-1 animate-pulse rounded-full bg-white/10" />
            <span className="size-11 animate-pulse rounded-full bg-white/10" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function StoryArchiveSkeleton() {
  return (
    <div
      className="skeleton-stage mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10"
      aria-busy="true"
      aria-label="Loading story archive"
    >
      <div className="flex items-center gap-3" style={stagger(0)}>
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-9 w-36 rounded-lg" />
          <Skeleton className="h-3.5 w-64 max-w-full" />
        </div>
      </div>
      <Skeleton className="h-3 w-28" />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((tile) => (
          <div key={tile} style={stagger(tile + 1)}>
            <Skeleton className="aspect-[9/16] w-full rounded-2xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function StoryArchiveDetailSkeleton() {
  return (
    <div
      className="skeleton-stage mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10"
      aria-busy="true"
      aria-label="Loading story details"
    >
      <div className="flex items-center gap-3" style={stagger(0)}>
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-7 w-40 rounded-lg" />
          <Skeleton className="h-3 w-56 max-w-full" />
        </div>
      </div>
      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        <div className="mx-auto w-full max-w-[340px]" style={stagger(1)}>
          <Skeleton className="aspect-[9/16] w-full rounded-[28px]" />
        </div>
        <div className="flex flex-1 flex-col gap-4" style={stagger(2)}>
          <Skeleton className="h-12 w-full rounded-2xl" />
          <div className="grid grid-cols-3 gap-2">
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
          </div>
          <Skeleton className="h-10 w-full rounded-full" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
