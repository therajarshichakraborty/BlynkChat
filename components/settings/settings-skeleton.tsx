import { Skeleton, stagger } from "@/components/ui/skeleton";

const sections = [
  { rows: ["w-full", "w-full", "w-2/3"] },
  { rows: ["w-full"] },
];

export function SettingsSkeleton() {
  return (
    <div
      className="skeleton-stage min-w-0 flex-1 overflow-hidden"
      aria-busy="true"
      aria-label="Loading settings"
    >
      <div className="skeleton-stage mx-auto flex max-w-3xl flex-col gap-10 px-4 py-6 md:px-8 md:py-10">
        <div className="flex flex-col gap-2.5">
          <Skeleton className="h-8 w-36 rounded-lg" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        {sections.map((section, index) => (
          <div
            key={index}
            className="flex flex-col gap-5 bg-transparent"
            style={stagger(index + 1)}
          >
            <div className="flex flex-col gap-2">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-3.5 w-60 max-w-full" />
            </div>
            {index === 0 ? (
              <div className="flex items-center gap-4">
                <Skeleton className="size-18 rounded-full" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ) : null}
            {section.rows.map((width, row) => (
              <Skeleton key={row} className={`h-11 rounded-lg ${width}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
