import "server-only";
import { db } from "../db";
import { conflict, notFound } from "../errors";
import { personDetailSelect, toPerson } from "../views/people";
import type { PersonView } from "@/types/conversation";
import { blockedUserIds } from "./blocks";

export async function getMe(userId: string): Promise<PersonView> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: personDetailSelect,
  });
  if (!user) throw notFound("Your account could not be found.");
  return toPerson(user);
}

export async function listAccounts(userId: string): Promise<PersonView[]> {
  const blocked = await blockedUserIds(userId);
  const users = await db.user.findMany({
    where: { id: { not: userId, notIn: [...blocked] } },
    select: personDetailSelect,
    orderBy: { name: "asc" },
  });
  return users.map(toPerson);
}

export async function searchPeople(
  userId: string,
  query: string,
  take = 20,
): Promise<PersonView[]> {
  const needle = query.trim().replace(/^@/, "");
  if (!needle) return [];
  const blocked = await blockedUserIds(userId);
  const users = await db.user.findMany({
    where: {
      id: { not: userId, notIn: [...blocked] },
      OR: [
        { username: { contains: needle, mode: "insensitive" } },
        { name: { contains: needle, mode: "insensitive" } },
      ],
    },
    select: personDetailSelect,
    orderBy: { username: "asc" },
    take,
  });
  return users.map(toPerson);
}

type ProfileInput = {
  name: string;
  username: string;
  bio: string;
};

export async function updateProfile(
  userId: string,
  input: ProfileInput,
): Promise<PersonView> {
  const taken = await db.user.findFirst({
    where: { username: input.username, id: { not: userId } },
    select: { id: true },
  });
  if (taken)
    throw conflict("That username is taken.", {
      username: "That username is taken.",
    });
  const user = await db.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      username: input.username,
      displayUsername: input.username,
      bio: input.bio,
    },
    select: personDetailSelect,
  });
  return toPerson(user);
}
