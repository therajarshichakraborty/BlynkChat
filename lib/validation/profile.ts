import { z } from "zod";
import { usernameSchema } from "./auth";

export const bioLimit = 160;

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter a display name.")
    .max(60, "Use up to 60 characters."),
  username: usernameSchema,
  bio: z.string().trim().max(bioLimit, `Use up to ${bioLimit} characters.`),
});

export type ProfileValues = z.input<typeof profileSchema>;
