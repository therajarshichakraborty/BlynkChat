import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
  className?: string;
};

export function EmptyState({
  icon,
  title,
  description,
  children,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex animate-rise flex-col items-center justify-center gap-5 px-6 py-16 text-center",
        className,
      )}
    >
      <span className="relative inline-grid size-16 place-items-center rounded-2xl border border-line bg-card text-accent-text shadow-md before:absolute before:-inset-6 before:-z-10 before:rounded-full before:bg-glow before:blur-2xl">
        {icon}
      </span>
      <div className="flex max-w-sm flex-col gap-1.5">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <p className="text-base text-pretty text-muted">{description}</p>
      </div>
      {children}
    </div>
  );
}
