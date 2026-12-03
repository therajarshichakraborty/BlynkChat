import type { CSSProperties } from "react";
import { cn } from "@/lib/utils/cn";

type SkeletonProps = {
  className?: string;
};

export function Skeleton({ className }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("skeleton block rounded-md", className)}
    />
  );
}

export function stagger(index: number): CSSProperties {
  return { "--stagger": index } as CSSProperties;
}
