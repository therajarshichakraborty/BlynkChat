import type { ArchivedStory } from "@/types/story";

export type ArchiveMonth = {
  key: string;
  label: string;
  stories: ArchivedStory[];
};

export function groupArchiveByMonth(
  stories: ArchivedStory[],
  timeZone: string,
): ArchiveMonth[] {
  const keyFormat = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
  });
  const labelFormat = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    month: "long",
    year: "numeric",
  });
  const months: ArchiveMonth[] = [];
  for (const story of stories) {
    const key = keyFormat.format(new Date(story.createdAt));
    const last = months.at(-1);
    if (last && last.key === key) last.stories.push(story);
    else
      months.push({
        key,
        label: labelFormat.format(new Date(story.createdAt)),
        stories: [story],
      });
  }
  return months;
}

export function archiveDay(iso: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    day: "numeric",
    month: "short",
  }).formatToParts(new Date(iso));
  return {
    day: parts.find((part) => part.type === "day")?.value ?? "",
    month: parts.find((part) => part.type === "month")?.value ?? "",
  };
}

export function fullDateTime(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

export function timeLeft(expiresAt: string, now = Date.now()) {
  const minutes = Math.max(
    0,
    Math.ceil((new Date(expiresAt).getTime() - now) / 60_000),
  );
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function clock(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function clipRange(startMs: number, clipMs: number) {
  return `${clock(startMs)}–${clock(startMs + clipMs)} · ${clipMs / 1000}s`;
}
