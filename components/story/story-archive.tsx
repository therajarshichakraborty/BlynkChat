import type { Route } from "next";
import Link from "next/link";
import { ArchiveIcon } from "@/components/icons/archive-icon";
import { ChevronLeftIcon } from "@/components/icons/chevron-left-icon";
import { EyeIcon } from "@/components/icons/eye-icon";
import { HeartIcon } from "@/components/icons/heart-icon";
import { MusicIcon } from "@/components/icons/music-icon";
import { PlusIcon } from "@/components/icons/plus-icon";
import { buttonClasses } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/empty-state";
import { archiveDay, groupArchiveByMonth } from "@/lib/utils/story-archive";
import type { ArchivedStory } from "@/types/story";
import { StoryCanvas } from "./story-canvas";

type StoryArchiveProps = {
  stories: ArchivedStory[];
  timeZone: string;
};

function ArchiveTile({
  story,
  timeZone,
}: {
  story: ArchivedStory;
  timeZone: string;
}) {
  const { day, month } = archiveDay(story.createdAt, timeZone);
  return (
    <li>
      <Link
        href={`/stories/archive/${story.id}` as Route}
        aria-label={`Story from ${day} ${month}`}
        className="group relative block aspect-[9/16] overflow-hidden rounded-2xl shadow-xs ring-1 ring-line transition-[box-shadow,scale] duration-200 ease-smooth hover:shadow-md active:scale-[0.98]"
      >
        <StoryCanvas
          body={story.body}
          gradient={story.gradient}
          font={story.font}
          align={story.align}
          mentions={story.mentions.map((mention) => mention.username)}
          reshared={story.reshared}
          resharedUnavailable={story.resharedUnavailable}
          className="pointer-events-none relative h-full w-full"
        />
        <span className="absolute top-2 left-2 flex flex-col items-center rounded-lg bg-white/95 px-2 py-1 leading-none text-[#0a0a0b] shadow-sm">
          <span className="text-md font-semibold">{day}</span>
          <span className="text-2xs font-medium uppercase">{month}</span>
        </span>
        {story.active ? (
          <span className="absolute top-2 right-2 rounded-full bg-accent-solid px-2 py-0.5 text-2xs font-semibold text-on-accent shadow-sm">
            Live
          </span>
        ) : null}
        <span className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 bg-gradient-to-t from-black/60 to-transparent px-2.5 pt-6 pb-2 text-xs font-medium text-white">
          <span className="flex items-center gap-1">
            <EyeIcon size={13} /> {story.stats.views}
          </span>
          <span className="flex items-center gap-1">
            <HeartIcon size={13} /> {story.stats.likes}
          </span>
          {story.music ? <MusicIcon size={13} className="ml-auto" /> : null}
        </span>
      </Link>
    </li>
  );
}

export function StoryArchive({ stories, timeZone }: StoryArchiveProps) {
  const months = groupArchiveByMonth(stories, timeZone);
  return (
    <main id="main" className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10">
        <header className="flex items-center gap-3">
          <Link
            href="/stories"
            aria-label="Back to stories"
            className="inline-grid size-10 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-raised hover:text-fg"
          >
            <ChevronLeftIcon size={20} />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h1 className="text-3xl font-semibold">Archive</h1>
            <p className="text-base text-muted">
              Every story you&apos;ve shared. Only you can see this.
            </p>
          </div>
        </header>

        {months.length === 0 ? (
          <EmptyState
            icon={<ArchiveIcon size={24} />}
            title="Your archive is empty"
            description="Stories you share are kept here after they disappear, with their views, likes and replies."
          >
            <Link href="/stories/new" className={buttonClasses({ size: "md" })}>
              <PlusIcon size={17} />
              New story
            </Link>
          </EmptyState>
        ) : null}

        {months.map((month) => (
          <section
            key={month.key}
            aria-labelledby={`archive-${month.key}`}
            className="flex flex-col gap-3"
          >
            <h2
              id={`archive-${month.key}`}
              className="px-1 text-2xs font-semibold tracking-wider text-muted uppercase"
            >
              {month.label}
            </h2>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
              {month.stories.map((story) => (
                <ArchiveTile key={story.id} story={story} timeZone={timeZone} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
