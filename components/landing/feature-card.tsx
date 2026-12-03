import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type FeatureCardProps = {
  id: string;
  icon: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
  className?: string;
};

export function FeatureCard({
  id,
  icon,
  title,
  description,
  children,
  className,
}: FeatureCardProps) {
  return (
    <article
      id={id}
      aria-labelledby={`${id}-title`}
      data-spotlight=""
      className={cn(
        "group/card reveal relative flex scroll-mt-24 flex-col gap-6 overflow-hidden rounded-xl border border-line bg-card p-6 shadow-xs transition-[translate,box-shadow,border-color] duration-500 ease-smooth before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-linear-to-r before:from-transparent before:via-fg/25 before:to-transparent before:opacity-0 before:transition-opacity before:duration-500 hover:-translate-y-1 hover:border-line-strong hover:shadow-md hover:before:opacity-100 md:p-7",
        className,
      )}
    >
      <div className="flex flex-col">
        <span className="inline-grid size-8 place-items-center rounded-md border border-line bg-surface text-fg transition-[rotate,scale] duration-500 ease-spring group-hover/card:-rotate-6 group-hover/card:scale-110">
          {icon}
        </span>
        <h3
          id={`${id}-title`}
          className="mt-5 text-lg font-semibold tracking-tight"
        >
          {title}
        </h3>
        <p className="mt-2 max-w-md text-base text-muted">{description}</p>
      </div>
      {children}
    </article>
  );
}
