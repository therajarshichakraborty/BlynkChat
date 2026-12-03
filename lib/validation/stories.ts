import { z } from "zod";
import {
  musicClipMinMs,
  musicPreviewMs,
  storyAligns,
  storyFonts,
  storyGradients,
} from "@/types/story";
import { idSchema } from "./common";
import { messageBodyLimit } from "./messages";

export const storyBodyLimit = 500;
export const storyCaptionLimit = 200;

export const createStorySchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Write something for your story.")
    .max(storyBodyLimit, `Stories can be up to ${storyBodyLimit} characters.`),
  gradient: z.enum(storyGradients),
  font: z.enum(storyFonts),
  align: z.enum(storyAligns),
  allowReplies: z.boolean(),
  allowResharing: z.boolean(),
  music: z
    .object({
      trackId: z.string().regex(/^\d{1,20}$/, "Pick a song from the list."),
      startMs: z.number().int().min(0).max(25_000),
      clipMs: z
        .number()
        .int()
        .min(musicClipMinMs, "The song needs to play for at least 5 seconds.")
        .max(musicPreviewMs, "Songs can play for up to 30 seconds."),
    })
    .optional(),
});

export const storyIdSchema = z.object({ storyId: idSchema });

export const authorIdSchema = z.object({ authorId: idSchema });

export const reshareStorySchema = z.object({
  storyId: idSchema,
  caption: z
    .string()
    .trim()
    .max(
      storyCaptionLimit,
      `Captions can be up to ${storyCaptionLimit} characters.`,
    ),
});

export const likeStorySchema = z.object({
  storyId: idSchema,
  liked: z.boolean(),
});

export const replyStorySchema = z.object({
  storyId: idSchema,
  clientId: z.string().trim().min(8).max(64),
  body: z
    .string()
    .trim()
    .min(1, "Write a reply first.")
    .max(
      messageBodyLimit,
      `Replies can be up to ${messageBodyLimit} characters.`,
    ),
});

export const musicSearchSchema = z.object({
  query: z.string().trim().max(80),
  artist: z.string().trim().max(60).optional(),
});

export type CreateStoryValues = z.input<typeof createStorySchema>;
