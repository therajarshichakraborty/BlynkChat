import type { Metadata } from "next";
import { StoryComposer } from "@/components/story/story-composer";
import { findReshareSource, getMusicArtists } from "@/lib/data/stories";
import { getProfile } from "@/lib/data/users";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = {
  title: "New story",
};

type NewStoryPageProps = {
  searchParams: Promise<{ reshare?: string | string[] }>;
};

export default async function NewStoryPage({
  searchParams,
}: NewStoryPageProps) {
  const user = await requireUser();
  const { reshare } = await searchParams;
  const reshareId =
    typeof reshare === "string" && reshare.length <= 64 ? reshare : null;
  const [me, source] = await Promise.all([
    getProfile(user.id),
    reshareId ? findReshareSource(user.id, reshareId) : null,
  ]);
  return (
    <StoryComposer
      key={reshareId ?? "new"}
      me={me}
      artists={getMusicArtists()}
      reshare={source}
    />
  );
}
