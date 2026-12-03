import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryArchiveDetail } from "@/components/story/story-archive-detail";
import { findArchivedStory } from "@/lib/data/stories";
import { requireUser } from "@/lib/server/session";

type ArchivedStoryPageProps = {
  params: Promise<{ storyId: string }>;
};

export const metadata: Metadata = {
  title: "Story details",
};

export default async function ArchivedStoryPage({
  params,
}: ArchivedStoryPageProps) {
  const user = await requireUser();
  const { storyId } = await params;
  const story = await findArchivedStory(user.id, storyId);
  if (!story) notFound();
  return <StoryArchiveDetail key={story.id} story={story} />;
}
