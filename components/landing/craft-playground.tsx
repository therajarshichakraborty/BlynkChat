"use client";

import { useState } from "react";
import { CheckCheckIcon } from "@/components/icons/check-check-icon";
import { cn } from "@/lib/utils/cn";

const accents = [
  { name: "Classic", colour: "#209af4" },
  { name: "Sindoor", colour: "#a8322d" },
  { name: "Neel", colour: "#34467a" },
  { name: "Ganga", colour: "#2f6b63" },
  { name: "Terracotta", colour: "#b0563a" },
  { name: "Shaal", colour: "#55663b" },
  { name: "Ink", colour: "#221c18" },
];

const wallpapers = [
  { name: "Plain", className: "bg-surface" },
  { name: "Kagoj", className: "wallpaper-kagoj" },
  { name: "Alpana", className: "wallpaper-alpana" },
  { name: "Kantha", className: "wallpaper-kantha" },
  { name: "Jamdani", className: "wallpaper-jamdani" },
];

export function CraftPlayground() {
  const [accent, setAccent] = useState(accents[1] ?? accents[0]);
  const [wallpaper, setWallpaper] = useState(wallpapers[2] ?? wallpapers[0]);
  if (!accent || !wallpaper) return null;

  return (
    <div
      data-spotlight=""
      className="reveal grid gap-6 rounded-xl border border-line bg-card p-5 shadow-xs sm:p-6 md:col-span-2 md:grid-cols-[1fr_1.1fr]"
    >
      <div className="flex flex-col gap-6">
        <fieldset>
          <legend className="text-base font-semibold">Accent colour</legend>
          <p className="mt-1 text-sm text-muted">{accent.name}</p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {accents.map((item) => (
              <label
                key={item.name}
                title={item.name}
                className="relative cursor-pointer"
              >
                <input
                  type="radio"
                  name="landing-accent"
                  className="peer sr-only"
                  checked={item.name === accent.name}
                  onChange={() => setAccent(item)}
                />
                <span
                  className="block size-9 rounded-full border-2 border-card shadow-[0_0_0_1px_var(--line-strong)] transition-[scale,box-shadow] duration-300 ease-spring peer-checked:scale-110 peer-checked:shadow-[0_0_0_2px_var(--fg)] peer-focus-visible:shadow-[0_0_0_3px_var(--ring)] hover:scale-105"
                  style={{ background: item.colour }}
                />
                <span className="sr-only">{item.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-base font-semibold">Wallpaper</legend>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {wallpapers.map((item) => (
              <label
                key={item.name}
                className="flex cursor-pointer flex-col gap-1.5"
              >
                <input
                  type="radio"
                  name="landing-wallpaper"
                  className="peer sr-only"
                  checked={item.name === wallpaper.name}
                  onChange={() => setWallpaper(item)}
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "aspect-[3/4] rounded-md border border-line transition-[box-shadow,translate] duration-300 ease-spring peer-checked:-translate-y-0.5 peer-checked:shadow-[0_0_0_2px_var(--fg)] peer-focus-visible:shadow-[0_0_0_3px_var(--ring)]",
                    item.className,
                  )}
                />
                <span className="text-center text-2xs text-muted">
                  {item.name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div
        aria-label={`Preview with ${accent.name} and ${wallpaper.name}`}
        role="img"
        className={cn(
          "flex min-h-64 flex-col justify-end gap-2.5 rounded-lg border border-line p-4 transition-colors duration-500",
          wallpaper.className,
        )}
      >
        <span className="max-w-[80%] self-start rounded-lg rounded-bl-xs bg-card px-3.5 py-2 text-sm shadow-xs">
          Shubho sokal! Cha hobe? ☕
        </span>
        <span
          className="inline-flex max-w-[80%] items-end gap-2 self-end rounded-lg rounded-br-xs px-3.5 py-2 text-sm text-white shadow-xs transition-colors duration-500"
          style={{ background: accent.colour }}
        >
          Ekdom, ghat e dekha hobe
          <span className="inline-flex items-center gap-0.5 text-2xs opacity-80">
            9:02
            <CheckCheckIcon size={13} />
          </span>
        </span>
        <span className="max-w-[80%] self-start rounded-lg rounded-bl-xs bg-card px-3.5 py-2 text-sm shadow-xs">
          🌸
        </span>
      </div>
    </div>
  );
}
