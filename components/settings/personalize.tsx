"use client";

import type { ReactNode } from "react";
import { emojiPalette } from "@/components/chat/emoji-picker";
import { VolumeIcon } from "@/components/icons/volume-icon";
import { IconButton } from "@/components/ui/icon-button";
import { Switch } from "@/components/ui/switch";
import {
  accents,
  bubbleShapes,
  densities,
  textSizes,
  updateAppearance,
  useAppearance,
  type Accent,
  type BubbleShape,
  type Density,
  type TextSize,
} from "@/lib/appearance";
import { playReceiveSound } from "@/lib/sounds";
import { cn } from "@/lib/utils/cn";
import { Segmented } from "./segmented";
import { WallpaperTiles } from "./wallpaper-tiles";

const accentSwatches: Record<Accent, { label: string; colour: string }> = {
  classic: { label: "Classic", colour: "#209af4" },
  sindoor: { label: "Sindoor", colour: "#a8322d" },
  neel: { label: "Neel", colour: "#34467a" },
  ganga: { label: "Ganga", colour: "#2f6b63" },
  terracotta: { label: "Terracotta", colour: "#b0563a" },
  shaal: { label: "Shaal", colour: "#55663b" },
  ink: { label: "Ink", colour: "#221c18" },
};

const bubbleLabels: Record<BubbleShape, string> = {
  soft: "Soft",
  round: "Round",
  sharp: "Sharp",
};

const textLabels: Record<TextSize, string> = {
  small: "Small",
  medium: "Medium",
  large: "Large",
};

const densityLabels: Record<Density, string> = {
  comfy: "Comfy",
  compact: "Compact",
};

const favouriteLimit = 6;

function Row({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-0.5">
        <span className="text-md font-medium">{title}</span>
        {description ? (
          <span className="text-sm text-muted">{description}</span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function Preview() {
  const { wallpaper } = useAppearance();
  return (
    <div
      aria-hidden="true"
      className={cn(
        "chat-thread flex flex-col gap-3 rounded-2xl border border-line bg-bg p-4",
        wallpaper !== "plain" && `wallpaper-${wallpaper}`,
      )}
    >
      <div className="chat-bubble max-w-[75%] self-start rounded-2xl rounded-tl-md bg-bubble px-4 py-2.5 text-md">
        Ki khobor? Coffee House e asbi aaj? ☕
      </div>
      <div className="chat-bubble max-w-[75%] self-end rounded-2xl rounded-br-md bg-bubble-out px-4 py-2.5 text-md text-on-bubble-out">
        Obosshoi! Sondhe chhota nagad 🙌
      </div>
    </div>
  );
}

export function Personalize() {
  const appearance = useAppearance();

  function toggleFavourite(emoji: string) {
    const current = appearance.favourites;
    const next = current.includes(emoji)
      ? current.filter((item) => item !== emoji)
      : [...current, emoji].slice(-favouriteLimit);
    updateAppearance({ favourites: next });
  }

  return (
    <div className="flex flex-col divide-y divide-line">
      <div className="pb-4">
        <Preview />
      </div>
      <Row title="Accent" description="Buttons, highlights and your bubbles.">
        <div
          role="radiogroup"
          aria-label="Accent colour"
          className="flex flex-wrap gap-2"
        >
          {accents.map((accent) => (
            <button
              key={accent}
              type="button"
              role="radio"
              aria-checked={appearance.accent === accent}
              aria-label={accentSwatches[accent].label}
              title={accentSwatches[accent].label}
              onClick={() => updateAppearance({ accent })}
              className={cn(
                "size-8 rounded-full ring-offset-2 ring-offset-bg transition-[scale,box-shadow] duration-200 ease-spring hover:scale-110",
                appearance.accent === accent && "scale-110 ring-2 ring-fg",
              )}
              style={{ backgroundColor: accentSwatches[accent].colour }}
            />
          ))}
        </div>
      </Row>
      <div className="flex flex-col gap-3 py-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-md font-medium">Chat wallpaper</span>
          <span className="text-sm text-muted">
            The default for every chat. You can change it per chat from its info
            panel.
          </span>
        </div>
        <WallpaperTiles
          label="Default chat wallpaper"
          value={appearance.wallpaper}
          onChange={(wallpaper) => updateAppearance({ wallpaper })}
        />
      </div>
      <Row title="Bubbles">
        <Segmented
          label="Bubble shape"
          options={bubbleShapes}
          labels={bubbleLabels}
          value={appearance.bubble}
          onChange={(bubble) => updateAppearance({ bubble })}
        />
      </Row>
      <Row title="Text size">
        <Segmented
          label="Text size"
          options={textSizes}
          labels={textLabels}
          value={appearance.text}
          onChange={(text) => updateAppearance({ text })}
        />
      </Row>
      <Row title="Spacing">
        <Segmented
          label="Message spacing"
          options={densities}
          labels={densityLabels}
          value={appearance.density}
          onChange={(density) => updateAppearance({ density })}
        />
      </Row>
      <div className="flex flex-col gap-3 py-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-md font-medium">Favourite emojis</span>
          <span className="text-sm text-muted">
            Pick up to {favouriteLimit}. They show first in the emoji picker.
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {emojiPalette.map((emoji) => {
            const chosen = appearance.favourites.includes(emoji);
            return (
              <button
                key={emoji}
                type="button"
                aria-pressed={chosen}
                aria-label={`${chosen ? "Remove" : "Add"} ${emoji}`}
                onClick={() => toggleFavourite(emoji)}
                className={cn(
                  "inline-grid size-10 place-items-center rounded-xl border text-xl transition-[background-color,border-color,scale] duration-150 active:scale-90",
                  chosen
                    ? "border-accent-line bg-accent-soft"
                    : "border-transparent hover:bg-raised",
                )}
              >
                {emoji}
              </button>
            );
          })}
        </div>
      </div>
      <Row title="Sounds" description="A soft chime when you send or receive.">
        <span className="flex items-center gap-2">
          <IconButton label="Play a sample sound" onClick={playReceiveSound}>
            <VolumeIcon size={18} />
          </IconButton>
          <Switch
            label="Message sounds"
            checked={appearance.sounds}
            onChange={(sounds) => updateAppearance({ sounds })}
          />
        </span>
      </Row>
    </div>
  );
}
