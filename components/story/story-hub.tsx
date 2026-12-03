"use client";

import type { Route } from "next";
import Link from "next/link";
import { ApertureIcon } from "@/components/icons/aperture-icon";
import { ArchiveIcon } from "@/components/icons/archive-icon";
import { PlusIcon } from "@/components/icons/plus-icon";
import { buttonClasses } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/empty-state";
import { shortAgo } from "@/lib/utils/time";
import type { SenderView } from "@/types/message";
import type { StoryTray, StoryTrayEntry } from "@/types/story";
import { StoryRing } from "./story-ring";
import { useStoryTray } from "./use-story-tray";

type StoryHubProps = {
  initial: StoryTray;
  me: SenderView;
};

function StoryRow({ entry }: { entry: StoryTrayEntry }) {
  return (
    <li>
      <Link
        href={`/stories/${entry.author.id}` as Route}
        className="flex animate-rise items-center gap-3.5 rounded-xl px-3 py-2.5 transition-colors duration-150 hover:bg-raised/70"
      >
        <StoryRing person={entry.author} unseen={entry.unseen > 0} size="lg" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-md font-medium">
            {entry.author.name}
          </span>
          <span className="truncate text-sm text-muted">
            {shortAgo(entry.latestAt)} ago ·{" "}
            {entry.count === 1 ? "1 story" : `${entry.count} stories`}
            {entry.unseen > 0 ? ` · ${entry.unseen} new` : ""}
          </span>
        </span>
      </Link>
    </li>
  );
}

export function StoryHub({ initial, me }: StoryHubProps) {
  const tray = useStoryTray(initial);
  const fresh = tray.others.filter((entry) => entry.unseen > 0);
  const viewed = tray.others.filter((entry) => entry.unseen === 0);

  return (
    <main id="main" className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10">
        <header className="flex items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h1 className="text-3xl font-semibold">Stories</h1>
            <p className="text-base text-muted">
              Words, songs and mentions that disappear after 24 hours.
            </p>
          </div>
          <Link
            href={"/stories/archive" as Route}
            aria-label="Story archive"
            className={buttonClasses({
              variant: "outline",
              size: "md",
              className: "max-sm:w-10 max-sm:px-0",
            })}
          >
            <ArchiveIcon size={17} />
            <span className="max-sm:hidden">Archive</span>
          </Link>
          <Link href="/stories/new" className={buttonClasses({ size: "md" })}>
            <PlusIcon size={17} />
            New story
          </Link>
        </header>

        <Link
          href={(tray.mine ? `/stories/${me.id}` : "/stories/new") as Route}
          className="group flex items-center gap-4 rounded-2xl border border-line bg-card p-4 shadow-xs transition-[box-shadow,border-color] duration-200 hover:border-line-strong hover:shadow-sm"
        >
          <StoryRing person={me} unseen={false} />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-md font-semibold">Your story</span>
            <span className="truncate text-sm text-muted">
              {tray.mine
                ? `${tray.mine.count === 1 ? "1 story" : `${tray.mine.count} stories`} · ${shortAgo(tray.mine.latestAt)} ago · tap to see who viewed`
                : "Share a thought, tag a friend, add a Bangla song."}
            </span>
          </span>
          <span className="inline-grid size-10 place-items-center rounded-full bg-accent-soft text-accent-text transition-transform duration-200 ease-spring group-hover:scale-105">
            <PlusIcon size={18} />
          </span>
        </Link>

        {tray.others.length === 0 ? (
          <EmptyState
            icon={<ApertureIcon size={24} />}
            title="No stories yet"
            description="When people you chat with share a story, it shows up here."
          />
        ) : null}

        {fresh.length > 0 ? (
          <section
            aria-labelledby="stories-recent"
            className="flex flex-col gap-1"
          >
            <h2
              id="stories-recent"
              className="px-3 text-2xs font-semibold tracking-wider text-muted uppercase"
            >
              Recent
            </h2>
            <ul className="flex flex-col gap-0.5">
              {fresh.map((entry) => (
                <StoryRow key={entry.author.id} entry={entry} />
              ))}
            </ul>
          </section>
        ) : null}

        {viewed.length > 0 ? (
          <section
            aria-labelledby="stories-viewed"
            className="flex flex-col gap-1"
          >
            <h2
              id="stories-viewed"
              className="px-3 text-2xs font-semibold tracking-wider text-muted uppercase"
            >
              Viewed
            </h2>
            <ul className="flex flex-col gap-0.5">
              {viewed.map((entry) => (
                <StoryRow key={entry.author.id} entry={entry} />
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </main>
  );
}
