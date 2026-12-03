import type { SenderView } from "./message";

export const storyGradients = [
  "paper",
  "sunset",
  "ocean",
  "aurora",
  "blossom",
  "ember",
  "forest",
  "midnight",
  "monsoon",
] as const;

export const storyFonts = ["clean", "serif", "mono", "bold"] as const;

export const storyAligns = ["center", "left"] as const;

export type StoryGradient = (typeof storyGradients)[number];
export type StoryFont = (typeof storyFonts)[number];
export type StoryAlign = (typeof storyAligns)[number];

export type MusicTrack = {
  id: string;
  title: string;
  artist: string;
  artworkUrl: string;
  previewUrl: string;
  durationMs: number;
};

export const musicPreviewMs = 30_000;

export const musicClipMinMs = 5000;

export const musicClipPresets = [20_000, musicPreviewMs] as const;

export const defaultMusicClipMs = 20_000;

export type StoryMusic = {
  trackId: string;
  title: string;
  artist: string;
  artworkUrl: string;
  previewUrl: string;
  startMs: number;
  clipMs: number;
};

export type StoryMention = {
  id: string;
  username: string;
  name: string;
};

export type StoryCard = {
  id: string;
  author: SenderView;
  body: string;
  gradient: StoryGradient;
  font: StoryFont;
  align: StoryAlign;
};

export type StoryItem = {
  id: string;
  body: string;
  gradient: StoryGradient;
  font: StoryFont;
  align: StoryAlign;
  createdAt: string;
  expiresAt: string;
  music: StoryMusic | null;
  allowReplies: boolean;
  allowResharing: boolean;
  reshared: StoryCard | null;
  resharedUnavailable: boolean;
  mentions: StoryMention[];
  seen: boolean;
  liked: boolean;
  stats: { views: number; likes: number } | null;
};

export type ArchivedStory = StoryItem & {
  active: boolean;
  stats: { views: number; likes: number };
  replies: number;
};

export type AuthorStories = {
  author: SenderView;
  mine: boolean;
  stories: StoryItem[];
};

export type StoryTrayEntry = {
  author: SenderView;
  mine: boolean;
  count: number;
  unseen: number;
  latestAt: string;
};

export type StoryTray = {
  mine: StoryTrayEntry | null;
  others: StoryTrayEntry[];
};

export type StoryViewerEntry = {
  person: SenderView;
  viewedAt: string;
  liked: boolean;
};

export type StoryReplyView = {
  id: string;
  author: string;
  text: string;
  gradient: StoryGradient;
  font: StoryFont;
  available: boolean;
};
