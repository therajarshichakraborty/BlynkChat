"use client";

import type { Route } from "next";
import Link from "next/link";
import { PlusIcon } from "@/components/icons/plus-icon";
import { Avatar } from "@/components/ui/avatar";
import { firstName } from "@/lib/utils/messages";
import type { SenderView } from "@/types/message";
import type { StoryTray as StoryTrayData } from "@/types/story";
import { StoryRing } from "./story-ring";
import { useStoryTray } from "./use-story-tray";

type StoryTrayProps = {
  initial: StoryTrayData;
  me: SenderView;
};

export function StoryTray({ initial, me }: StoryTrayProps) {
  const tray = useStoryTray(initial);

  return (
    <section aria-label="Stories" className="-mx-2 mb-1">
      <ul className="flex gap-3 overflow-x-auto px-4 pt-1 pb-3 [scrollbar-width:none]">
        <li className="shrink-0">
          <Link
            href={(tray.mine ? `/stories/${me.id}` : "/stories/new") as Route}
            prefetch
            className="group/story flex w-[72px] flex-col items-center gap-1.5 text-center"
          >
            <span className="relative">
              {tray.mine ? (
                <StoryRing person={me} unseen={false} />
              ) : (
                <span className="grid size-[68px] place-items-center rounded-full">
                  <Avatar
                    initials={me.initials}
                    tone={me.tone}
                    image={me.image}
                    size="xl"
                    className="block leading-none"
                  />
                </span>
              )}
              {tray.mine ? null : (
                <span className="absolute right-1 bottom-1 inline-grid size-5 place-items-center rounded-full bg-accent-solid text-on-accent ring-2 ring-bg transition-transform duration-200 ease-spring group-hover/story:scale-110">
                  <PlusIcon size={13} strokeWidth={2.5} />
                </span>
              )}
            </span>
            <span className="w-full truncate text-2xs font-medium text-muted">
              Your story
            </span>
          </Link>
        </li>
        {tray.others.map((entry) => (
          <li key={entry.author.id} className="shrink-0">
            <Link
              href={`/stories/${entry.author.id}` as Route}
              className="flex w-[72px] animate-pop flex-col items-center gap-1.5 text-center"
            >
              <StoryRing person={entry.author} unseen={entry.unseen > 0} />
              <span
                className={
                  entry.unseen > 0
                    ? "w-full truncate text-2xs font-semibold text-fg"
                    : "w-full truncate text-2xs font-medium text-muted"
                }
              >
                {firstName(entry.author.name)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
