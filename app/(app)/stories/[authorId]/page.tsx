import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryViewer } from "@/components/story/story-viewer";
import { findAuthorStories, getNextStoryAuthor } from "@/lib/data/stories";
import { requireUser } from "@/lib/server/session";

type StoryPageProps = {
  params: Promise<{ authorId: string }>;
};

export const metadata: Metadata = {
  title: "Story",
};

export default async function StoryPage({ params }: StoryPageProps) {
  const user = await requireUser();
  const { authorId } = await params;
  const [stories, nextAuthorId] = await Promise.all([
    findAuthorStories(user.id, authorId),
    getNextStoryAuthor(user.id, authorId),
  ]);
  if (!stories) notFound();
  return (
    <StoryViewer
      key={authorId}
      data={stories}
      nextAuthorId={stories.mine ? null : nextAuthorId}
    />
  );
}
