import "server-only";
import type {
  Prisma,
  StoryAlign as DbStoryAlign,
  StoryFont as DbStoryFont,
  StoryGradient as DbStoryGradient,
} from "@/prisma/generated/client";
import type { MessageView } from "@/types/message";
import {
  defaultMusicClipMs,
  musicPreviewMs,
  type AuthorStories,
  type StoryAlign,
  type StoryCard,
  type StoryFont,
  type StoryGradient,
  type StoryItem,
  type StoryTray,
  type StoryTrayEntry,
  type StoryViewerEntry,
} from "@/types/story";
import { db } from "../db";
import { forbidden, invalid, notFound } from "../errors";
import { assertWithinLimit } from "../rate-limit";
import { publish, toUsers } from "../realtime/publish";
import { personSelect, toSender } from "../views/people";
import { blockStatus, blockedUserIds } from "./blocks";
import { getOrCreateDirect } from "./conversations";
import { sendMessage } from "./messages";
import { lookupTrack } from "./music";
import { oneLine, pushToUsers } from "./push";

export const storyLifetimeMs = 24 * 60 * 60 * 1000;
const mentionPattern = /@([a-z0-9_]{3,20})/gi;
const maxMentions = 10;

export type CreateStoryInput = {
  body: string;
  gradient: StoryGradient;
  font: StoryFont;
  align: StoryAlign;
  allowReplies: boolean;
  allowResharing: boolean;
  music?: { trackId: string; startMs: number; clipMs: number };
};

export function toGradient(value: DbStoryGradient): StoryGradient {
  return value.toLowerCase() as StoryGradient;
}

export function toFont(value: DbStoryFont): StoryFont {
  return value.toLowerCase() as StoryFont;
}

function toAlign(value: DbStoryAlign): StoryAlign {
  return value.toLowerCase() as StoryAlign;
}

function sharesConversationWith(viewerId: string): Prisma.UserWhereInput {
  return {
    memberships: {
      some: {
        leftAt: null,
        conversation: {
          type: { in: ["DIRECT", "GROUP"] },
          members: { some: { userId: viewerId, leftAt: null } },
        },
      },
    },
  };
}

function notBlockedWith(viewerId: string): Prisma.UserWhereInput {
  return {
    blocksMade: { none: { blockedId: viewerId } },
    blocksReceived: { none: { blockerId: viewerId } },
  };
}

function visibleStoriesWhere(
  viewerId: string,
  now: Date,
): Prisma.StoryWhereInput {
  return {
    expiresAt: { gt: now },
    OR: [
      { authorId: viewerId },
      {
        author: notBlockedWith(viewerId),
        OR: [
          { mentions: { some: { userId: viewerId } } },
          { author: sharesConversationWith(viewerId) },
        ],
      },
    ],
  };
}

async function requireVisibleStory(viewerId: string, storyId: string) {
  const story = await db.story.findFirst({
    where: { id: storyId, ...visibleStoriesWhere(viewerId, new Date()) },
    select: {
      id: true,
      authorId: true,
      body: true,
      allowReplies: true,
      allowResharing: true,
      gradient: true,
      font: true,
      align: true,
      resharedFromId: true,
    },
  });
  if (!story) throw notFound("This story is no longer available.");
  return story;
}

export async function storyAudienceIds(authorId: string) {
  const rows = await db.user.findMany({
    where: {
      id: { not: authorId },
      ...notBlockedWith(authorId),
      ...sharesConversationWith(authorId),
    },
    select: { id: true },
  });
  return rows.map((row) => row.id);
}

export async function listStoryTray(userId: string): Promise<StoryTray> {
  const stories = await db.story.findMany({
    where: visibleStoriesWhere(userId, new Date()),
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      createdAt: true,
      authorId: true,
      author: { select: personSelect },
      views: { where: { viewerId: userId }, select: { id: true }, take: 1 },
    },
  });

  const byAuthor = new Map<string, StoryTrayEntry>();
  for (const story of stories) {
    const mine = story.authorId === userId;
    const entry = byAuthor.get(story.authorId) ?? {
      author: toSender(story.author),
      mine,
      count: 0,
      unseen: 0,
      latestAt: story.createdAt.toISOString(),
    };
    entry.count += 1;
    if (!mine && story.views.length === 0) entry.unseen += 1;
    entry.latestAt = story.createdAt.toISOString();
    byAuthor.set(story.authorId, entry);
  }

  const entries = [...byAuthor.values()];
  const others = entries
    .filter((entry) => !entry.mine)
    .sort((a, b) =>
      a.unseen > 0 !== b.unseen > 0
        ? a.unseen > 0
          ? -1
          : 1
        : b.latestAt.localeCompare(a.latestAt),
    );
  return { mine: entries.find((entry) => entry.mine) ?? null, others };
}

export const storySelect = {
  id: true,
  authorId: true,
  body: true,
  gradient: true,
  font: true,
  align: true,
  createdAt: true,
  expiresAt: true,
  allowReplies: true,
  allowResharing: true,
  musicTrackId: true,
  musicTitle: true,
  musicArtist: true,
  musicArtworkUrl: true,
  musicPreviewUrl: true,
  musicStartMs: true,
  musicClipMs: true,
  resharedFromId: true,
  resharedFrom: {
    select: {
      id: true,
      authorId: true,
      body: true,
      gradient: true,
      font: true,
      align: true,
      expiresAt: true,
      author: { select: personSelect },
    },
  },
  mentions: {
    select: { user: { select: { id: true, username: true, name: true } } },
  },
  _count: { select: { views: true } },
} satisfies Prisma.StorySelect;

export type StoryRow = Prisma.StoryGetPayload<{ select: typeof storySelect }>;

function toCard(
  row: NonNullable<StoryRow["resharedFrom"]>,
  blocked: Set<string>,
  now: Date,
): StoryCard | null {
  if (row.expiresAt <= now || blocked.has(row.authorId)) return null;
  return {
    id: row.id,
    author: toSender(row.author),
    body: row.body,
    gradient: toGradient(row.gradient),
    font: toFont(row.font),
    align: toAlign(row.align),
  };
}

export function toItem(
  row: StoryRow,
  options: {
    mine: boolean;
    view: { likedAt: Date | null } | undefined;
    likes: number;
    blocked: Set<string>;
    now: Date;
  },
): StoryItem {
  const reshared = row.resharedFrom
    ? toCard(row.resharedFrom, options.blocked, options.now)
    : null;
  return {
    id: row.id,
    body: row.body,
    gradient: toGradient(row.gradient),
    font: toFont(row.font),
    align: toAlign(row.align),
    createdAt: row.createdAt.toISOString(),
    expiresAt: row.expiresAt.toISOString(),
    music:
      row.musicTrackId && row.musicPreviewUrl
        ? {
            trackId: row.musicTrackId,
            title: row.musicTitle ?? "",
            artist: row.musicArtist ?? "",
            artworkUrl: row.musicArtworkUrl ?? "",
            previewUrl: row.musicPreviewUrl,
            startMs: row.musicStartMs,
            clipMs: row.musicClipMs,
          }
        : null,
    allowReplies: row.allowReplies,
    allowResharing: row.allowResharing,
    reshared,
    resharedUnavailable: row.resharedFromId !== null && reshared === null,
    mentions: row.mentions.map((mention) => mention.user),
    seen: options.mine || options.view !== undefined,
    liked: options.view?.likedAt != null,
    stats: options.mine
      ? { views: row._count.views, likes: options.likes }
      : null,
  };
}

export async function listAuthorStories(
  userId: string,
  authorId: string,
): Promise<AuthorStories> {
  const now = new Date();
  const [rows, author, blocked] = await Promise.all([
    db.story.findMany({
      where: { authorId, ...visibleStoriesWhere(userId, now) },
      orderBy: { createdAt: "asc" },
      select: storySelect,
    }),
    db.user.findUnique({ where: { id: authorId }, select: personSelect }),
    blockedUserIds(userId),
  ]);
  if (!author || rows.length === 0)
    throw notFound("These stories are no longer available.");
  const mine = authorId === userId;
  const ids = rows.map((row) => row.id);
  const [views, likes] = await Promise.all([
    db.storyView.findMany({
      where: { storyId: { in: ids }, viewerId: userId },
      select: { storyId: true, likedAt: true },
    }),
    mine
      ? db.storyView.groupBy({
          by: ["storyId"],
          where: { storyId: { in: ids }, likedAt: { not: null } },
          _count: { _all: true },
        })
      : [],
  ]);
  const viewByStory = new Map(views.map((view) => [view.storyId, view]));
  const likesByStory = new Map(
    likes.map((row) => [row.storyId, row._count._all]),
  );
  return {
    author: toSender(author),
    mine,
    stories: rows.map((row) =>
      toItem(row, {
        mine,
        view: viewByStory.get(row.id),
        likes: likesByStory.get(row.id) ?? 0,
        blocked,
        now,
      }),
    ),
  };
}

export async function nextUnseenAuthor(userId: string, afterAuthorId: string) {
  const tray = await listStoryTray(userId);
  const index = tray.others.findIndex(
    (entry) => entry.author.id === afterAuthorId,
  );
  const candidates = tray.others.slice(index + 1);
  return candidates.find((entry) => entry.unseen > 0)?.author.id ?? null;
}

async function resolveMentions(authorId: string, body: string) {
  const usernames = [
    ...new Set(
      [...body.matchAll(mentionPattern)].map((match) =>
        (match[1] ?? "").toLowerCase(),
      ),
    ),
  ].slice(0, maxMentions);
  if (usernames.length === 0) return [];
  const users = await db.user.findMany({
    where: {
      username: { in: usernames },
      id: { not: authorId },
      ...notBlockedWith(authorId),
    },
    select: { id: true },
  });
  return users.map((user) => user.id);
}

async function announceStory(
  storyId: string,
  authorId: string,
  mentioned: string[],
) {
  await publish(
    "story.created",
    { storyId, authorId },
    { kind: "contacts", userId: authorId, directOnly: false },
  );
  if (mentioned.length > 0)
    await publish("story.created", { storyId, authorId }, toUsers(mentioned));
  await publish("story.created", { storyId, authorId }, toUsers([authorId]));
}

export async function notifyStoryMentions(
  authorId: string,
  storyId: string,
  mentioned: string[],
) {
  if (mentioned.length === 0) return;
  const [author, story] = await Promise.all([
    db.user.findUnique({
      where: { id: authorId },
      select: { name: true, image: true },
    }),
    db.story.findUnique({ where: { id: storyId }, select: { body: true } }),
  ]);
  await pushToUsers(mentioned, {
    title: `${author?.name ?? "Someone"} mentioned you in their story`,
    body: oneLine(story?.body ?? ""),
    url: `/stories/${authorId}`,
    tag: `story-${storyId}`,
    icon: author?.image,
  });
}

export type StoryCreated = { id: string; mentioned: string[] };

export async function createStory(
  userId: string,
  input: CreateStoryInput,
): Promise<StoryCreated> {
  assertWithinLimit("action", userId);
  const body = input.body.trim();
  if (!body) throw invalid("Write something for your story.");
  const [mentioned, track] = await Promise.all([
    resolveMentions(userId, body),
    input.music ? lookupTrack(input.music.trackId).catch(() => null) : null,
  ]);
  if (input.music && !track)
    throw invalid("That song is not available right now. Pick another one.");
  const playableMs = Math.min(
    track?.durationMs ?? musicPreviewMs,
    musicPreviewMs,
  );
  const clipMs = Math.min(
    input.music?.clipMs ?? defaultMusicClipMs,
    playableMs,
  );
  const startMs = input.music
    ? Math.min(input.music.startMs, Math.max(0, playableMs - clipMs))
    : 0;

  const story = await db.story.create({
    data: {
      authorId: userId,
      kind: "TEXT",
      body,
      gradient: input.gradient.toUpperCase() as DbStoryGradient,
      font: input.font.toUpperCase() as DbStoryFont,
      align: input.align.toUpperCase() as DbStoryAlign,
      allowReplies: input.allowReplies,
      allowResharing: input.allowResharing,
      expiresAt: new Date(Date.now() + storyLifetimeMs),
      ...(track
        ? {
            musicTrackId: track.id,
            musicTitle: track.title,
            musicArtist: track.artist,
            musicArtworkUrl: track.artworkUrl,
            musicPreviewUrl: track.previewUrl,
            musicStartMs: startMs,
            musicClipMs: clipMs,
          }
        : {}),
      mentions: { create: mentioned.map((id) => ({ userId: id })) },
    },
    select: { id: true },
  });
  await announceStory(story.id, userId, mentioned);
  return { id: story.id, mentioned };
}

export async function reshareStory(
  userId: string,
  storyId: string,
  caption: string,
): Promise<StoryCreated> {
  assertWithinLimit("action", userId);
  const original = await requireVisibleStory(userId, storyId);
  if (original.authorId === userId)
    throw invalid("You can't reshare your own story.");
  if (!original.allowResharing)
    throw forbidden("This story can't be reshared.");
  const sourceId = original.resharedFromId ?? original.id;
  const text = caption.trim();
  const mentioned = await resolveMentions(userId, text);

  const story = await db.story.create({
    data: {
      authorId: userId,
      kind: "TEXT",
      body: text,
      gradient: original.gradient,
      font: original.font,
      align: "CENTER",
      resharedFromId: sourceId,
      expiresAt: new Date(Date.now() + storyLifetimeMs),
      mentions: { create: mentioned.map((id) => ({ userId: id })) },
    },
    select: { id: true },
  });
  await announceStory(story.id, userId, mentioned);
  return { id: story.id, mentioned };
}

export async function getReshareSource(
  userId: string,
  storyId: string,
): Promise<StoryCard> {
  const story = await requireVisibleStory(userId, storyId);
  if (story.authorId === userId)
    throw invalid("You can't reshare your own story.");
  if (!story.allowResharing) throw forbidden("This story can't be reshared.");
  const source = await db.story.findUniqueOrThrow({
    where: { id: story.resharedFromId ?? story.id },
    select: {
      id: true,
      body: true,
      gradient: true,
      font: true,
      align: true,
      author: { select: personSelect },
    },
  });
  return {
    id: source.id,
    author: toSender(source.author),
    body: source.body,
    gradient: toGradient(source.gradient),
    font: toFont(source.font),
    align: toAlign(source.align),
  };
}

export async function notifyReshare(userId: string, storyId: string) {
  const story = await db.story.findUnique({
    where: { id: storyId },
    select: {
      resharedFrom: { select: { authorId: true, id: true } },
      author: { select: { name: true, image: true } },
    },
  });
  const original = story?.resharedFrom;
  if (!original || original.authorId === userId) return;
  await pushToUsers([original.authorId], {
    title: `${story.author.name} shared your story`,
    body: "Tap to see it in their story.",
    url: `/stories/${userId}`,
    tag: `reshare-${storyId}`,
    icon: story.author.image,
  });
}

export async function deleteStory(userId: string, storyId: string) {
  const story = await db.story.findUnique({
    where: { id: storyId },
    select: { authorId: true },
  });
  if (!story || story.authorId !== userId)
    throw notFound("That story could not be found.");
  await db.story.delete({ where: { id: storyId } });
  await publish(
    "story.deleted",
    { storyId, authorId: userId },
    { kind: "contacts", userId, directOnly: false },
  );
  await publish(
    "story.deleted",
    { storyId, authorId: userId },
    toUsers([userId]),
  );
  return { storyId };
}

async function publishViewStats(storyId: string, authorId: string) {
  const [views, likes] = await Promise.all([
    db.storyView.count({ where: { storyId } }),
    db.storyView.count({ where: { storyId, likedAt: { not: null } } }),
  ]);
  await publish("story.viewed", { storyId, views, likes }, toUsers([authorId]));
}

export async function markStoryViewed(userId: string, storyId: string) {
  const story = await requireVisibleStory(userId, storyId);
  if (story.authorId === userId) return { storyId };
  const existing = await db.storyView.findUnique({
    where: { storyId_viewerId: { storyId, viewerId: userId } },
    select: { id: true },
  });
  if (existing) return { storyId };
  await db.storyView.upsert({
    where: { storyId_viewerId: { storyId, viewerId: userId } },
    create: { storyId, viewerId: userId },
    update: {},
  });
  await publishViewStats(storyId, story.authorId);
  return { storyId };
}

export async function likeStory(
  userId: string,
  storyId: string,
  liked: boolean,
) {
  const story = await requireVisibleStory(userId, storyId);
  if (story.authorId === userId)
    throw invalid("You can't like your own story.");
  const likedAt = liked ? new Date() : null;
  await db.storyView.upsert({
    where: { storyId_viewerId: { storyId, viewerId: userId } },
    create: { storyId, viewerId: userId, likedAt },
    update: { likedAt },
  });
  await publishViewStats(storyId, story.authorId);
  return { storyId, liked };
}

export async function listStoryViewers(
  userId: string,
  storyId: string,
): Promise<StoryViewerEntry[]> {
  const story = await db.story.findUnique({
    where: { id: storyId },
    select: { authorId: true },
  });
  if (!story || story.authorId !== userId)
    throw notFound("That story could not be found.");
  const views = await db.storyView.findMany({
    where: { storyId },
    orderBy: [
      { likedAt: { sort: "desc", nulls: "last" } },
      { viewedAt: "desc" },
    ],
    take: 500,
    select: {
      viewedAt: true,
      likedAt: true,
      viewer: { select: personSelect },
    },
  });
  return views.map((view) => ({
    person: toSender(view.viewer),
    viewedAt: view.viewedAt.toISOString(),
    liked: view.likedAt !== null,
  }));
}

export async function replyToStory(
  userId: string,
  input: { storyId: string; body: string; clientId: string },
): Promise<{ conversationId: string; message: MessageView; created: boolean }> {
  const story = await requireVisibleStory(userId, input.storyId);
  if (story.authorId === userId)
    throw invalid("You can't reply to your own story.");
  if (!story.allowReplies)
    throw forbidden("Replies are turned off for this story.");
  if ((await blockStatus(userId, story.authorId)) !== "none")
    throw forbidden("You cannot message this person.");
  const conversationId = await getOrCreateDirect(userId, story.authorId);
  const result = await sendMessage(userId, {
    conversationId,
    clientId: input.clientId,
    body: input.body,
    storyId: story.id,
  });
  return {
    conversationId,
    message: result.message,
    created: result.created === true,
  };
}
