import { CheckCheckIcon } from "@/components/icons/check-check-icon";
import { Avatar } from "@/components/ui/avatar";

export function RealtimePreview() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full min-h-52 flex-col gap-3 rounded-lg border border-line bg-surface p-4"
    >
      <div className="flex items-start gap-2.5">
        <Avatar initials="KM" tone="violet" size="sm" />
        <span className="inline-flex items-end gap-2 rounded-lg rounded-tl-xs bg-raised px-3.5 py-2 text-sm">
          Is the build green?
          <span className="text-2xs text-muted">10:01</span>
        </span>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2 py-0.5 text-2xs font-medium text-muted">
          <span className="relative inline-flex size-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-success/60" />
            <span className="relative size-1.5 rounded-full bg-success" />
          </span>
          Live
        </span>
      </div>
      <div className="self-end">
        <span className="inline-flex items-end gap-2 rounded-lg rounded-br-xs bg-accent-solid px-3.5 py-2 text-sm text-on-accent">
          All checks passed, deploying now
          <span className="inline-flex items-center gap-0.5 text-2xs opacity-80">
            10:01
            <CheckCheckIcon size={13} className="text-read" />
          </span>
        </span>
      </div>
      <div className="mt-auto flex items-center gap-2.5">
        <Avatar initials="KM" tone="violet" size="sm" />
        <span className="inline-flex gap-1 rounded-full bg-raised px-3 py-2.5">
          <span className="size-1.5 animate-typing rounded-full bg-muted" />
          <span className="size-1.5 animate-typing rounded-full bg-muted [animation-delay:150ms]" />
          <span className="size-1.5 animate-typing rounded-full bg-muted [animation-delay:300ms]" />
        </span>
      </div>
    </div>
  );
}
