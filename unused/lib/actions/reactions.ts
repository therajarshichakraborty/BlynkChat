"use server";

import { runAction } from "@/lib/server/action";
import { toggleReaction as toggleReactionService } from "@/lib/server/services/reactions";
import { reactionSchema } from "@/lib/validation/reactions";

export async function toggleReaction(input: {
  messageId: string;
  emoji: string;
}) {
  return runAction(reactionSchema, input, (userId, data) =>
    toggleReactionService(userId, data.messageId, data.emoji),
  );
}
