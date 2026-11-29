import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type EyebrowProps = {
  children: ReactNode;
  pulse?: boolean;
  className?: string;
};

export function Eyebrow({ children, pulse = false, className }: EyebrowProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.14em] text-muted uppercase",
        className,
      )}
    >
      <span className="relative inline-flex size-1.5">
        {pulse ? (
          <span className="absolute inset-0 animate-ping rounded-full bg-fg/40" />
        ) : null}
        <span className="relative size-1.5 rounded-full bg-fg" />
      </span>
      {children}
    </span>
  );
}
