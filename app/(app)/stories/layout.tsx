import type { ReactNode } from "react";
import { Suspense } from "react";
import { StoriesSplit } from "@/components/story/stories-split";
import { StoryListPane } from "@/components/story/story-list-pane";
import { StoryListSkeleton } from "@/components/story/story-skeletons";
import { requireUser } from "@/lib/server/session";

export default async function StoriesLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireUser();

  return (
    <StoriesSplit
      list={
        <Suspense fallback={<StoryListSkeleton />}>
          <StoryListPane userId={user.id} />
        </Suspense>
      }
    >
      {children}
    </StoriesSplit>
  );
}
