"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { runAction } from "@/lib/server/action";
import { blockUser, unblockUser } from "@/lib/server/services/blocks";
import { idSchema } from "@/lib/validation/common";

const personSchema = z.object({ userId: idSchema });

function refreshBlockedViews() {
  revalidatePath("/chats", "layout");
  revalidatePath("/people");
  revalidatePath("/settings");
}

export async function blockPerson(input: { userId: string }) {
  return runAction(personSchema, input, async (userId, data) => {
    await blockUser(userId, data.userId);
    refreshBlockedViews();
    return null;
  });
}

export async function unblockPerson(input: { userId: string }) {
  return runAction(personSchema, input, async (userId, data) => {
    await unblockUser(userId, data.userId);
    refreshBlockedViews();
    return null;
  });
}
