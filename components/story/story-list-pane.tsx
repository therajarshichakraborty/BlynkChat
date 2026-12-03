import { getStoryTray } from "@/lib/data/stories";
import { getProfile } from "@/lib/data/users";
import { StoryList } from "./story-list";

type StoryListPaneProps = {
  userId: string;
};

export async function StoryListPane({ userId }: StoryListPaneProps) {
  const [tray, me] = await Promise.all([
    getStoryTray(userId),
    getProfile(userId),
  ]);
  return <StoryList initial={tray} me={me} />;
}
