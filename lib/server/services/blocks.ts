import "server-only";
import type { PersonView } from "@/types/conversation";
import { db } from "../db";
import { forbidden, notFound } from "../errors";
import { publish, toUsers } from "../realtime/publish";
import { personDetailSelect, toPerson } from "../views/people";

export type BlockStatus = "none" | "by-me" | "by-them";

export async function blockStatus(
  userId: string,
  otherId: string,
): Promise<BlockStatus> {
  const blocks = await db.block.findMany({
    where: {
      OR: [
        { blockerId: userId, blockedId: otherId },
        { blockerId: otherId, blockedId: userId },
      ],
    },
    select: { blockerId: true },
  });
  if (blocks.some((block) => block.blockerId === userId)) return "by-me";
  if (blocks.length > 0) return "by-them";
  return "none";
}

export async function blockedUserIds(userId: string): Promise<Set<string>> {
  const blocks = await db.block.findMany({
    where: { OR: [{ blockerId: userId }, { blockedId: userId }] },
    select: { blockerId: true, blockedId: true },
  });
  return new Set(
    blocks.map((block) =>
      block.blockerId === userId ? block.blockedId : block.blockerId,
    ),
  );
}

export async function listBlockedPeople(userId: string): Promise<PersonView[]> {
  const blocks = await db.block.findMany({
    where: { blockerId: userId },
    select: { blocked: { select: personDetailSelect } },
    orderBy: { createdAt: "desc" },
  });
  return blocks.map((block) => toPerson(block.blocked));
}

async function announceBlockChange(userId: string, otherId: string) {
  const directKey = [userId, otherId].sort().join(":");
  const direct = await db.conversation.findUnique({
    where: { directKey },
    select: { id: true },
  });
  if (!direct) return;
  await publish(
    "conversation.updated",
    { conversationId: direct.id },
    toUsers([userId, otherId]),
  );
}

export async function blockUser(userId: string, otherId: string) {
  if (userId === otherId) throw forbidden("You cannot block yourself.");
  const other = await db.user.findUnique({
    where: { id: otherId },
    select: { id: true },
  });
  if (!other) throw notFound("That person could not be found.");
  await db.block.upsert({
    where: { blockerId_blockedId: { blockerId: userId, blockedId: otherId } },
    create: { blockerId: userId, blockedId: otherId },
    update: {},
  });
  await announceBlockChange(userId, otherId);
}

export async function unblockUser(userId: string, otherId: string) {
  const { count } = await db.block.deleteMany({
    where: { blockerId: userId, blockedId: otherId },
  });
  if (count > 0) await announceBlockChange(userId, otherId);
}
