"use server";

import { after } from "next/server";
import { runAction } from "@/lib/server/action";
import {
  collectionTracks,
  curatedCollections,
  searchTracks,
} from "@/lib/server/services/music";
import { notifyNewMessage } from "@/lib/server/services/push";
import {
  createStory as createStoryService,
  deleteStory as deleteStoryService,
  likeStory as likeStoryService,
  listStoryTray,
  listStoryViewers,
  markStoryViewed,
  notifyReshare,
  notifyStoryMentions,
  replyToStory as replyToStoryService,
  reshareStory as reshareStoryService,
} from "@/lib/server/services/stories";
import { searchPeople } from "@/lib/server/services/users";
import {
  createStorySchema,
  likeStorySchema,
  musicSearchSchema,
  replyStorySchema,
  reshareStorySchema,
  storyIdSchema,
  type CreateStoryValues,
} from "@/lib/validation/stories";
import { z } from "zod";

function logPushFailure(error: unknown) {
  console.error("[relay:push]", error);
}

export async function createStory(input: CreateStoryValues) {
  return runAction(createStorySchema, input, async (userId, data) => {
    const story = await createStoryService(userId, data);
    after(() =>
      notifyStoryMentions(userId, story.id, story.mentioned).catch(
        logPushFailure,
      ),
    );
    return { id: story.id };
  });
}

export async function reshareStory(input: {
  storyId: string;
  caption: string;
}) {
  return runAction(reshareStorySchema, input, async (userId, data) => {
    const story = await reshareStoryService(userId, data.storyId, data.caption);
    after(async () => {
      await notifyReshare(userId, story.id).catch(logPushFailure);
      await notifyStoryMentions(userId, story.id, story.mentioned).catch(
        logPushFailure,
      );
    });
    return { id: story.id };
  });
}

export async function deleteStory(input: { storyId: string }) {
  return runAction(storyIdSchema, input, (userId, data) =>
    deleteStoryService(userId, data.storyId),
  );
}

export async function viewStory(input: { storyId: string }) {
  return runAction(storyIdSchema, input, (userId, data) =>
    markStoryViewed(userId, data.storyId),
  );
}

export async function likeStory(input: { storyId: string; liked: boolean }) {
  return runAction(likeStorySchema, input, (userId, data) =>
    likeStoryService(userId, data.storyId, data.liked),
  );
}

export async function loadStoryViewers(input: { storyId: string }) {
  return runAction(storyIdSchema, input, (userId, data) =>
    listStoryViewers(userId, data.storyId),
  );
}

export async function loadStoryTray() {
  return runAction(z.object({}), {}, (userId) => listStoryTray(userId));
}

export async function replyToStory(input: {
  storyId: string;
  clientId: string;
  body: string;
}) {
  return runAction(replyStorySchema, input, async (userId, data) => {
    const result = await replyToStoryService(userId, data);
    if (result.created)
      after(() =>
        notifyNewMessage(userId, result.message.id).catch(logPushFailure),
      );
    return { conversationId: result.conversationId };
  });
}

export async function findMentionCandidates(input: { query: string }) {
  return runAction(
    z.object({ query: z.string().trim().max(40) }),
    input,
    (userId, data) => searchPeople(userId, data.query, 6),
  );
}

export async function searchMusic(input: { query: string; artist?: string }) {
  return runAction(musicSearchSchema, input, (_userId, data) =>
    data.artist ? collectionTracks(data.artist) : searchTracks(data.query),
  );
}

export async function loadMusicArtists() {
  return runAction(z.object({}), {}, async () =>
    curatedCollections.map((collection) => collection.name),
  );
}
