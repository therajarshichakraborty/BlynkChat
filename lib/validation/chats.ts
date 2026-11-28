import { z } from "zod";

export const chatListSchema = z.object({
  filter: z.enum(["all", "unread", "groups", "archived"]),
  query: z.string().trim().max(100),
});
