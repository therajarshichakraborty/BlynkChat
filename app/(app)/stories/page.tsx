import type { Metadata } from "next";
import { StoryHub } from "@/components/story/story-hub";
import { getStoryTray } from "@/lib/data/stories";
import { getProfile } from "@/lib/data/users";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = {
  title: "Stories",
  description: "Text stories with music from the people you chat with.",
};

export default async function StoriesPage() {
  const user = await requireUser();
  const [tray, me] = await Promise.all([
    getStoryTray(user.id),
    getProfile(user.id),
  ]);
  return <StoryHub initial={tray} me={me} />;
}
