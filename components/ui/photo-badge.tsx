import { CameraIcon } from "@/components/icons/camera-icon";
import { PlusIcon } from "@/components/icons/plus-icon";
import { cn } from "@/lib/utils/cn";

type PhotoBadgeProps = {
  empty?: boolean;
  className?: string;
};

export function PhotoBadge({ empty = false, className }: PhotoBadgeProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute -right-0.5 -bottom-0.5 inline-grid size-7 place-items-center rounded-full bg-fg text-bg shadow-md ring-[3px] ring-card transition-transform duration-300 ease-spring group-hover/photo:scale-110 group-hover/photo:-rotate-6",
        className,
      )}
    >
      {empty ? (
        <PlusIcon size={14} strokeWidth={2.4} />
      ) : (
        <CameraIcon size={13} />
      )}
    </span>
  );
}
