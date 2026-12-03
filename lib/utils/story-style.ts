import type { StoryFont, StoryGradient } from "@/types/story";

export const gradientClasses: Record<StoryGradient, string> = {
  sunset: "bg-linear-to-br from-[#ff6a88] via-[#ff5e62] to-[#c83e8a]",
  ocean: "bg-linear-to-br from-[#1fa2ff] via-[#1d6fd1] to-[#12387a]",
  aurora: "bg-linear-to-br from-[#0f9b8e] via-[#3a6fd5] to-[#6a3093]",
  blossom: "bg-linear-to-br from-[#f4a0b9] via-[#d4688f] to-[#8e3b72]",
  ember: "bg-linear-to-br from-[#f5af19] via-[#f26a1b] to-[#c3161c]",
  forest: "bg-linear-to-br from-[#71b280] via-[#2f7d6d] to-[#134e5e]",
  midnight: "bg-linear-to-br from-[#3a3d4a] via-[#1f2029] to-[#0b0b0f]",
  monsoon: "bg-linear-to-br from-[#6b8fd6] via-[#3d5a9e] to-[#182848]",
};

export const gradientLabels: Record<StoryGradient, string> = {
  sunset: "Sunset",
  ocean: "Ocean",
  aurora: "Aurora",
  blossom: "Blossom",
  ember: "Ember",
  forest: "Forest",
  midnight: "Midnight",
  monsoon: "Monsoon",
};

export const fontClasses: Record<StoryFont, string> = {
  clean: "font-sans font-semibold tracking-tight",
  serif: "font-[Georgia,'Times_New_Roman',serif] italic font-medium",
  mono: "font-mono font-medium tracking-tight",
  bold: "font-sans font-black uppercase tracking-tight",
};

export const fontLabels: Record<StoryFont, string> = {
  clean: "Clean",
  serif: "Serif",
  mono: "Mono",
  bold: "Bold",
};

export function storyTextSize(text: string, compact = false) {
  const length = text.length;
  if (compact)
    return length <= 40 ? "text-lg" : length <= 120 ? "text-md" : "text-sm";
  if (length <= 50) return "text-4xl md:text-5xl";
  if (length <= 140) return "text-3xl md:text-4xl";
  if (length <= 280) return "text-2xl md:text-3xl";
  return "text-xl md:text-2xl";
}

export const mentionSplitter = /(@[a-z0-9_]{3,20})/gi;

export function storyDurationMs(hasMusic: boolean, text: string) {
  if (hasMusic) return 15_000;
  return Math.min(12_000, 5000 + Math.floor(text.length / 40) * 1000);
}
