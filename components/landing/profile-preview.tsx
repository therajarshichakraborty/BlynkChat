import { cn } from "@/lib/utils/cn";
import { toneGradient } from "@/lib/utils/tone";

export function ProfilePreview() {
  return (
    <div
      aria-hidden="true"
      className="mt-auto flex items-center gap-5 rounded-lg border border-line bg-surface p-4"
    >
      <span className="relative inline-grid size-18 shrink-0 place-items-center">
        <span className="absolute inset-0 animate-[spin_14s_linear_infinite] rounded-full border border-dashed border-line-strong" />
        <span
          className={cn(
            "inline-grid size-14 place-items-center rounded-full text-lg font-semibold text-white",
            toneGradient("sky"),
          )}
        >
          RC
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-3">
        <span className="flex items-center gap-2">
          <span className="h-px flex-1 bg-line-strong" />
          <span className="size-3 rounded-full border border-line-strong bg-card shadow-xs" />
          <span className="h-px w-1/3 bg-line" />
        </span>
        <span className="flex gap-2">
          <span className="h-7 flex-1 rounded-md border border-line bg-white" />
          <span className="h-7 flex-1 rounded-md border border-line bg-[#09090b]" />
        </span>
      </span>
    </div>
  );
}
