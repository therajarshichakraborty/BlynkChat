import "server-only";
import { ServiceError } from "@/lib/server/errors";
import { curatedCollections } from "@/lib/server/services/music";
import {
  getReshareSource,
  listAuthorStories,
  listStoryTray,
  nextUnseenAuthor,
} from "@/lib/server/services/stories";
import type { AuthorStories, StoryCard, StoryTray } from "@/types/story";

export function getStoryTray(userId: string): Promise<StoryTray> {
  return listStoryTray(userId);
}

export async function findAuthorStories(
  userId: string,
  authorId: string,
): Promise<AuthorStories | null> {
  try {
    return await listAuthorStories(userId, authorId);
  } catch (error) {
    if (error instanceof ServiceError && error.code === "NOT_FOUND")
      return null;
    throw error;
  }
}

export function getNextStoryAuthor(
  userId: string,
  authorId: string,
): Promise<string | null> {
  return nextUnseenAuthor(userId, authorId);
}

export async function findReshareSource(
  userId: string,
  storyId: string,
): Promise<StoryCard | null> {
  try {
    return await getReshareSource(userId, storyId);
  } catch (error) {
    if (error instanceof ServiceError) return null;
    throw error;
  }
}

export function getMusicArtists(): string[] {
  return curatedCollections.map((collection) => collection.name);
}
