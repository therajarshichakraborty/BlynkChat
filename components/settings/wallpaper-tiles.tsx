"use client";

import { wallpapers, type Wallpaper } from "@/lib/appearance";
import { cn } from "@/lib/utils/cn";

export const wallpaperLabels: Record<Wallpaper, string> = {
  plain: "Plain",
  kagoj: "Kagoj",
  alpana: "Alpana",
  kantha: "Kantha",
  jamdani: "Jamdani",
};

type WallpaperTilesProps = {
  value: Wallpaper | null;
  onChange: (value: Wallpaper) => void;
  label: string;
};

export function WallpaperTiles({
  value,
  onChange,
  label,
}: WallpaperTilesProps) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid grid-cols-5 gap-2"
    >
      {wallpapers.map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={value === option}
          onClick={() => onChange(option)}
          className="group flex flex-col items-center gap-1.5"
        >
          <span
            className={cn(
              "h-14 w-full rounded-xl border border-line bg-bg transition-[box-shadow,scale] duration-200 ease-spring group-active:scale-95",
              option !== "plain" && `wallpaper-${option}`,
              value === option
                ? "ring-2 ring-accent-solid ring-offset-2 ring-offset-bg"
                : "group-hover:border-line-strong",
            )}
          />
          <span
            className={cn(
              "text-xs",
              value === option ? "font-semibold text-fg" : "text-muted",
            )}
          >
            {wallpaperLabels[option]}
          </span>
        </button>
      ))}
    </div>
  );
}
