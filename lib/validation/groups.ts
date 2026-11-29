import { z } from "zod";
import { idSchema } from "./common";

export const groupNameLimit = 48;
export const groupDescriptionLimit = 500;

const groupNameSchema = z
  .string()
  .trim()
  .min(1, "Give your group a name.")
  .max(groupNameLimit, `Use up to ${groupNameLimit} characters.`);

const groupDescriptionSchema = z
  .string()
  .trim()
  .max(groupDescriptionLimit, `Use up to ${groupDescriptionLimit} characters.`);

export const createGroupSchema = z.object({
  name: groupNameSchema,
  description: groupDescriptionSchema,
  memberIds: z
    .array(idSchema)
    .min(1, "Add at least one member.")
    .max(256, "Add up to 256 members at a time."),
});

export type CreateGroupValues = z.input<typeof createGroupSchema>;

export const membersSchema = z.object({
  conversationId: idSchema,
  userIds: z.array(idSchema).min(1, "Pick at least one person.").max(256),
});

export const memberSchema = z.object({
  conversationId: idSchema,
  userId: idSchema,
});

export const roleSchema = memberSchema.extend({
  role: z.enum(["ADMIN", "MEMBER"]),
});

export const groupDetailsSchema = z.object({
  conversationId: idSchema,
  name: groupNameSchema,
  description: groupDescriptionSchema,
});

export type GroupDetailsValues = z.input<typeof groupDetailsSchema>;
