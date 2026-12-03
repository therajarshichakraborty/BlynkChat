import "server-only";
import type { Prisma } from "@/prisma/generated/client";
import type { ArchivedStory } from "@/types/story";
import { db } from "../db";
import { notFound } from "../errors";
import { blockedUserIds } from "./blocks";
import { storySelect, toItem } from "./stories";

const archivePageSize = 120;

const archiveSelect = {
  ...storySelect,
  _count: { select: { views: true, replies: true } },
} satisfies Prisma.StorySelect;

type ArchiveRow = Prisma.StoryGetPayload<{ select: typeof archiveSelect }>;

async function likeCounts(storyIds: string[]) {
  if (storyIds.length === 0) return new Map<string, number>();
  const rows = await db.storyView.groupBy({
    by: ["storyId"],
    where: { storyId: { in: storyIds }, likedAt: { not: null } },
    _count: { _all: true },
  });
  return new Map(rows.map((row) => [row.storyId, row._count._all]));
}

function toArchived(
  row: ArchiveRow,
  likes: number,
  blocked: Set<string>,
  now: Date,
): ArchivedStory {
  const item = toItem(row, {
    mine: true,
    view: undefined,
    likes,
    blocked,
    now,
  });
  return {
    ...item,
    active: row.expiresAt > now,
    stats: { views: row._count.views, likes },
    replies: row._count.replies,
  };
}

export async function listStoryArchive(
  userId: string,
): Promise<ArchivedStory[]> {
  const now = new Date();
  const [rows, blocked] = await Promise.all([
    db.story.findMany({
      where: { authorId: userId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: archivePageSize,
      select: archiveSelect,
    }),
    blockedUserIds(userId),
  ]);
  const likes = await likeCounts(rows.map((row) => row.id));
  return rows.map((row) =>
    toArchived(row, likes.get(row.id) ?? 0, blocked, now),
  );
}

export async function getArchivedStory(
  userId: string,
  storyId: string,
): Promise<ArchivedStory> {
  const now = new Date();
  const [row, blocked] = await Promise.all([
    db.story.findFirst({
      where: { id: storyId, authorId: userId },
      select: archiveSelect,
    }),
    blockedUserIds(userId),
  ]);
  if (!row) throw notFound("That story could not be found.");
  const likes = await likeCounts([row.id]);
  return toArchived(row, likes.get(row.id) ?? 0, blocked, now);
}
