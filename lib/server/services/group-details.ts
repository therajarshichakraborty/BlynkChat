import "server-only";
import { db } from "../db";
import { publish, toConversation } from "../realtime/publish";
import { assertWithinLimit } from "../rate-limit";
import { removeImage, saveImage } from "../storage";
import { assertAvatarFile } from "./avatars";
import { requireGroupAdmin } from "./groups";
import { addSystemMessage, announce, names } from "./system-messages";

export type GroupDetailsInput = {
  name: string;
  description: string;
};

export async function updateGroupDetails(
  userId: string,
  conversationId: string,
  input: GroupDetailsInput,
) {
  const member = await requireGroupAdmin(userId, conversationId);
  const current = member.conversation;
  const renamed = (current.title ?? "") !== input.name;
  const described = current.description !== input.description;
  if (!renamed && !described)
    return { name: input.name, description: input.description };

  const messageIds = await db.$transaction(async (tx) => {
    await tx.conversation.update({
      where: { id: conversationId },
      data: { title: input.name, description: input.description },
    });
    const [actor = "Someone"] = await names(tx, [userId]);
    const ids: string[] = [];
    if (renamed)
      ids.push(
        await addSystemMessage(
          tx,
          conversationId,
          userId,
          `${actor} changed the group name to “${input.name}”`,
          { type: "group.renamed", name: input.name },
        ),
      );
    if (described)
      ids.push(
        await addSystemMessage(
          tx,
          conversationId,
          userId,
          input.description
            ? `${actor} changed the group description`
            : `${actor} removed the group description`,
          { type: "group.described" },
        ),
      );
    return ids;
  });

  await announce(conversationId, messageIds);
  await publish(
    "conversation.updated",
    { conversationId },
    toConversation(conversationId),
  );
  return { name: input.name, description: input.description };
}

async function changeGroupPhoto(
  userId: string,
  conversationId: string,
  image: string | null,
) {
  const member = await requireGroupAdmin(userId, conversationId);
  const previous = member.conversation.image;
  const messageId = await db.$transaction(async (tx) => {
    await tx.conversation.update({
      where: { id: conversationId },
      data: { image },
    });
    const [actor = "Someone"] = await names(tx, [userId]);
    return addSystemMessage(
      tx,
      conversationId,
      userId,
      image
        ? `${actor} changed the group photo`
        : `${actor} removed the group photo`,
      { type: "group.photo" },
    );
  });
  await removeImage(previous);
  await announce(conversationId, [messageId]);
  await publish(
    "conversation.updated",
    { conversationId },
    toConversation(conversationId),
  );
  return { image };
}

export async function replaceGroupPhoto(
  userId: string,
  conversationId: string,
  file: File,
) {
  await requireGroupAdmin(userId, conversationId);
  assertWithinLimit("upload", userId);
  assertAvatarFile(file);
  const image = await saveImage("groups", conversationId, file);
  return changeGroupPhoto(userId, conversationId, image).catch(
    async (error: unknown) => {
      await removeImage(image);
      throw error;
    },
  );
}

export async function clearGroupPhoto(userId: string, conversationId: string) {
  return changeGroupPhoto(userId, conversationId, null);
}
