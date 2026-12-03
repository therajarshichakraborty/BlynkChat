import { useSyncExternalStore } from "react";
import { z } from "zod";
import {
  appearanceRootKeys as rootKeys,
  appearanceStorageKey as storageKey,
} from "./appearance-script";

export const accents = [
  "classic",
  "sindoor",
  "neel",
  "ganga",
  "terracotta",
  "shaal",
  "ink",
] as const;
export const bubbleShapes = ["soft", "round", "sharp"] as const;
export const textSizes = ["small", "medium", "large"] as const;
export const densities = ["comfy", "compact"] as const;
export const wallpapers = [
  "plain",
  "kagoj",
  "alpana",
  "kantha",
  "jamdani",
] as const;

export type Accent = (typeof accents)[number];
export type BubbleShape = (typeof bubbleShapes)[number];
export type TextSize = (typeof textSizes)[number];
export type Density = (typeof densities)[number];
export type Wallpaper = (typeof wallpapers)[number];

export const defaultFavourites = ["❤️", "😂", "🙏", "😍", "👍", "🔥"];

const appearanceSchema = z.object({
  accent: z.enum(accents).catch("classic"),
  bubble: z.enum(bubbleShapes).catch("soft"),
  text: z.enum(textSizes).catch("medium"),
  density: z.enum(densities).catch("comfy"),
  wallpaper: z.enum(wallpapers).catch("plain"),
  chatWallpapers: z.record(z.string().max(64), z.enum(wallpapers)).catch({}),
  favourites: z
    .array(z.string().min(1).max(16))
    .max(8)
    .catch(defaultFavourites),
  sounds: z.boolean().catch(true),
});

export type Appearance = z.infer<typeof appearanceSchema>;

const changeEvent = "relay-appearance-change";

const fallback = appearanceSchema.parse({});
let cachedRaw: string | null = null;
let cachedValue: Appearance = fallback;

function read(): Appearance {
  const raw = localStorage.getItem(storageKey);
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    cachedValue = appearanceSchema.parse(raw ? JSON.parse(raw) : {});
  } catch {
    cachedValue = fallback;
  }
  return cachedValue;
}

function applyToRoot(value: Appearance) {
  const root = document.documentElement;
  for (const key of rootKeys) root.dataset[key] = value[key];
}

function subscribe(listener: () => void) {
  window.addEventListener(changeEvent, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(changeEvent, listener);
    window.removeEventListener("storage", listener);
  };
}

export function readAppearance() {
  return typeof window === "undefined" ? fallback : read();
}

export function updateAppearance(patch: Partial<Appearance>) {
  const next = appearanceSchema.parse({ ...read(), ...patch });
  localStorage.setItem(storageKey, JSON.stringify(next));
  applyToRoot(next);
  window.dispatchEvent(new Event(changeEvent));
}

export function setChatWallpaper(
  conversationId: string,
  wallpaper: Wallpaper | null,
) {
  const current = { ...read().chatWallpapers };
  if (wallpaper === null) delete current[conversationId];
  else current[conversationId] = wallpaper;
  updateAppearance({ chatWallpapers: current });
}

export function useAppearance() {
  return useSyncExternalStore(subscribe, read, () => fallback);
}

export function useChatWallpaper(conversationId: string) {
  const appearance = useAppearance();
  return {
    wallpaper:
      appearance.chatWallpapers[conversationId] ?? appearance.wallpaper,
    custom: conversationId in appearance.chatWallpapers,
  };
}
