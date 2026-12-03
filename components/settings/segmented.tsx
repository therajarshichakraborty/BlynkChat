"use client";

import { cn } from "@/lib/utils/cn";

type SegmentedProps<T extends string> = {
  label: string;
  options: readonly T[];
  labels: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
};

export function Segmented<T extends string>({
  label,
  options,
  labels,
  value,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex rounded-full border border-line bg-surface p-0.5"
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={value === option}
          onClick={() => onChange(option)}
          className={cn(
            "h-8 rounded-full px-3.5 text-sm transition-[background-color,color,box-shadow] duration-150",
            value === option
              ? "bg-card font-medium text-fg shadow-xs"
              : "text-muted hover:text-fg",
          )}
        >
          {labels[option]}
        </button>
      ))}
    </div>
  );
}
