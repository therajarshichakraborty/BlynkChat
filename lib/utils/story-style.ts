import type { StoryFont, StoryGradient } from "@/types/story";

export const gradientClasses: Record<StoryGradient, string> = {
  paper: "bg-[#fbfaf6]",
  sunset: "bg-linear-to-br from-[#ff7a8a] via-[#ff5e62] to-[#c83e8a]",
  ocean: "bg-linear-to-br from-[#2fb4ff] via-[#1d6fd1] to-[#12387a]",
  aurora: "bg-linear-to-br from-[#14a99a] via-[#3a6fd5] to-[#6a3093]",
  blossom: "bg-linear-to-br from-[#f7aec4] via-[#d4688f] to-[#8e3b72]",
  ember: "bg-linear-to-br from-[#f7b733] via-[#f26a1b] to-[#c3161c]",
  forest: "bg-linear-to-br from-[#7cbf8b] via-[#2f7d6d] to-[#134e5e]",
  midnight: "bg-linear-to-br from-[#3a3d4a] via-[#1f2029] to-[#0b0b0f]",
  monsoon: "bg-linear-to-br from-[#7b9de0] via-[#3d5a9e] to-[#182848]",
};

export const glowClasses: Record<StoryGradient, string> = {
  paper:
    "bg-[radial-gradient(ellipse_90%_55%_at_50%_0%,rgba(255,206,160,0.22),transparent_70%),radial-gradient(ellipse_80%_50%_at_50%_100%,rgba(120,140,255,0.08),transparent_70%)]",
  sunset: "story-glow",
  ocean: "story-glow",
  aurora: "story-glow",
  blossom: "story-glow",
  ember: "story-glow",
  forest: "story-glow",
  midnight: "story-glow",
  monsoon: "story-glow",
};

export function inkClass(gradient: StoryGradient) {
  return gradient === "paper" ? "story-ink-dark" : "story-ink-light";
}

export const gradientLabels: Record<StoryGradient, string> = {
  paper: "Paper",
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
