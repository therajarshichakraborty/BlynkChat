import type { Metadata } from "next";
import { StoryArchive } from "@/components/story/story-archive";
import { getStoryArchive } from "@/lib/data/stories";
import { requireUser } from "@/lib/server/session";
import { getTimeZone } from "@/lib/server/time-zone";

export const metadata: Metadata = {
  title: "Story archive",
  description: "Every story you have shared, with views, likes and replies.",
};

export default async function StoryArchivePage() {
  const user = await requireUser();
  const [stories, timeZone] = await Promise.all([
    getStoryArchive(user.id),
    getTimeZone(),
  ]);
  return <StoryArchive stories={stories} timeZone={timeZone} />;
}
