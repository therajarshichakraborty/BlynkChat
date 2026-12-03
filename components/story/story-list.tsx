"use client";

import type { Route } from "next";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ApertureIcon } from "@/components/icons/aperture-icon";
import { ArchiveIcon } from "@/components/icons/archive-icon";
import { PlusIcon } from "@/components/icons/plus-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { IconLink } from "@/components/ui/icon-link";
import { cn } from "@/lib/utils/cn";
import { shortAgo } from "@/lib/utils/time";
import type { SenderView } from "@/types/message";
import type { StoryTray, StoryTrayEntry } from "@/types/story";
import { StoryRing } from "./story-ring";
import { useStoryTray } from "./use-story-tray";

type StoryListProps = {
  initial: StoryTray;
  me: SenderView;
};

function storyCount(count: number) {
  return count === 1 ? "1 story" : `${count} stories`;
}

function StoryRow({
  entry,
  active,
}: {
  entry: StoryTrayEntry;
  active: boolean;
}) {
  return (
    <li>
      <Link
        href={`/stories/${entry.author.id}` as Route}
        prefetch
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex animate-rise items-center gap-3.5 rounded-2xl px-2.5 py-2 transition-colors duration-150",
          active ? "bg-card shadow-sm ring-1 ring-line" : "hover:bg-raised/70",
        )}
      >
        <StoryRing person={entry.author} unseen={entry.unseen > 0} size="lg" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            className={cn(
              "truncate text-md",
              entry.unseen > 0 ? "font-semibold" : "font-medium",
            )}
          >
            {entry.author.name}
          </span>
          <span className="truncate text-sm text-muted">
            {shortAgo(entry.latestAt)} ago · {storyCount(entry.count)}
          </span>
        </span>
        {entry.unseen > 0 ? (
          <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-accent-solid px-1.5 text-2xs font-semibold text-on-accent tabular-nums">
            {entry.unseen}
          </span>
        ) : null}
      </Link>
    </li>
  );
}

function Section({
  id,
  title,
  entries,
  activeId,
}: {
  id: string;
  title: string;
  entries: StoryTrayEntry[];
  activeId: string | undefined;
}) {
  if (entries.length === 0) return null;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-1">
      <h2
        id={id}
        className="px-3 pt-2 pb-1 text-2xs font-semibold tracking-wider text-muted uppercase"
      >
        {title}
      </h2>
      <ul className="flex flex-col gap-0.5">
        {entries.map((entry) => (
          <StoryRow
            key={entry.author.id}
            entry={entry}
            active={entry.author.id === activeId}
          />
        ))}
      </ul>
    </section>
  );
}

export function StoryList({ initial, me }: StoryListProps) {
  const tray = useStoryTray(initial);
  const params = useParams<{ authorId?: string }>();
  const activeId = params.authorId;
  const fresh = tray.others.filter((entry) => entry.unseen > 0);
  const viewed = tray.others.filter((entry) => entry.unseen === 0);
  const mineActive = activeId === me.id;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-4 px-4 pt-4 pb-3 md:pt-5">
        <div className="flex items-center gap-1">
          <h1 className="text-3xl font-semibold tracking-tight md:text-2xl">
            Stories
          </h1>
          <span className="ml-auto flex items-center gap-1">
            <IconLink href={"/stories/archive" as Route} label="Story archive">
              <ArchiveIcon size={19} />
            </IconLink>
            <IconLink href="/stories/new" label="New story" variant="outline">
              <PlusIcon size={19} />
            </IconLink>
          </span>
        </div>
        <Link
          href={(tray.mine ? `/stories/${me.id}` : "/stories/new") as Route}
          prefetch
          aria-current={mineActive ? "page" : undefined}
          className={cn(
            "group flex items-center gap-3.5 rounded-2xl border p-3 transition-[box-shadow,border-color,background-color] duration-200",
            mineActive
              ? "border-accent-line bg-accent-soft/60"
              : "border-line bg-card shadow-xs hover:border-line-strong hover:shadow-sm",
          )}
        >
          <span className="relative">
            <StoryRing person={me} unseen={false} size="lg" />
            {tray.mine ? null : (
              <span className="absolute -right-0.5 -bottom-0.5 inline-grid size-5 place-items-center rounded-full bg-accent-solid text-on-accent ring-2 ring-card">
                <PlusIcon size={12} strokeWidth={2.75} />
              </span>
            )}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-md font-semibold">Your story</span>
            <span className="truncate text-sm text-muted">
              {tray.mine
                ? `${storyCount(tray.mine.count)} · ${shortAgo(tray.mine.latestAt)} ago`
                : "Share a thought or a Bangla song"}
            </span>
          </span>
        </Link>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        {tray.others.length === 0 ? (
          <EmptyState
            icon={<ApertureIcon size={24} />}
            title="No stories yet"
            description="When people you chat with share a story, it shows up here."
            className="py-12"
          />
        ) : (
          <div className="flex flex-col gap-2">
            <Section
              id="stories-recent"
              title="Recent"
              entries={fresh}
              activeId={activeId}
            />
            <Section
              id="stories-viewed"
              title="Viewed"
              entries={viewed}
              activeId={activeId}
            />
          </div>
        )}
      </div>
    </div>
  );
}
