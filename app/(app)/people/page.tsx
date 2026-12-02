import type { Metadata } from "next";
import { PeopleDirectory } from "@/components/people/people-directory";
import { getPeople } from "@/lib/data/users";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = {
  title: "People",
  description: "Everyone you can chat with.",
};

type PeoplePageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function PeoplePage({ searchParams }: PeoplePageProps) {
  const user = await requireUser();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 64) : "";
  const people = await getPeople(user.id, query);

  return <PeopleDirectory people={people} query={query} />;
}
