import "server-only";
import { cache } from "react";
import { getMe, listAccounts, searchPeople } from "@/lib/server/services/users";
import type { PersonView } from "@/types/conversation";

export function getAccounts(userId: string): Promise<PersonView[]> {
  return listAccounts(userId);
}

export const getProfile = cache((userId: string): Promise<PersonView> =>
  getMe(userId),
);

export function findPeople(
  userId: string,
  query: string,
): Promise<PersonView[]> {
  return searchPeople(userId, query);
}
