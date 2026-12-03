import type { StoryFont, StoryGradient } from "@/types/story";

export const gradientClasses: Record<StoryGradient, string> = {
  paper: "bg-[#f6f1e7]",
  sunset: "bg-linear-to-b from-[#a8322d] via-[#8a2526] to-[#5c171b]",
  ocean: "bg-linear-to-b from-[#34467a] via-[#25335c] to-[#161f3a]",
  aurora: "bg-linear-to-b from-[#4c7a72] via-[#365c57] to-[#213b39]",
  blossom: "bg-linear-to-b from-[#f7ecdc] via-[#f1dcc0] to-[#e7c29b]",
  ember: "bg-linear-to-b from-[#bd6544] via-[#9a4a2f] to-[#6b301e]",
  forest: "bg-linear-to-b from-[#5d6b45] via-[#454f33] to-[#2b3220]",
  midnight: "bg-linear-to-b from-[#2b2622] via-[#1c1916] to-[#100e0c]",
  monsoon: "bg-linear-to-b from-[#66737f] via-[#4b5661] to-[#313941]",
};

const lightSurfaces = new Set<StoryGradient>(["paper", "blossom"]);

export function glowClass(gradient: StoryGradient) {
  return lightSurfaces.has(gradient) ? "story-glow-paper" : "story-glow";
}

export function inkClass(gradient: StoryGradient) {
  return lightSurfaces.has(gradient) ? "story-ink-dark" : "story-ink-light";
}

export const gradientLabels: Record<StoryGradient, string> = {
  paper: "Kagoj",
  sunset: "Sindoor",
  ocean: "Neel",
  aurora: "Ganga",
  blossom: "Shiuli",
  ember: "Terracotta",
  forest: "Shaal",
  midnight: "Raat",
  monsoon: "Barsha",
};

export const fontClasses: Record<StoryFont, string> = {
  clean: "font-sans font-semibold tracking-tight",
  serif:
    "font-[Georgia,'Noto_Serif_Bengali','Times_New_Roman',serif] font-medium",
  mono: "font-mono font-medium tracking-tight",
  bold: "font-sans font-extrabold uppercase tracking-[-0.01em]",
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
  if (length <= 24) return "text-[clamp(2rem,9cqw,3.25rem)]";
  if (length <= 60) return "text-[clamp(1.75rem,7.5cqw,2.75rem)]";
  if (length <= 140) return "text-[clamp(1.4rem,6cqw,2.15rem)]";
  if (length <= 280) return "text-[clamp(1.15rem,4.8cqw,1.7rem)]";
  return "text-[clamp(1rem,4.2cqw,1.4rem)]";
}

export const mentionSplitter = /(@[a-z0-9_]{3,20})/gi;

export function storyDurationMs(musicClipMs: number | null, text: string) {
  if (musicClipMs !== null) return musicClipMs;
  return Math.min(12_000, 5000 + Math.floor(text.length / 40) * 1000);
}
