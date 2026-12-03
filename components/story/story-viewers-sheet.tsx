"use client";

import { startTransition, useEffect, useEffectEvent, useState } from "react";
import { EyeIcon } from "@/components/icons/eye-icon";
import { HeartIcon } from "@/components/icons/heart-icon";
import { XIcon } from "@/components/icons/x-icon";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton, stagger } from "@/components/ui/skeleton";
import { loadStoryViewers } from "@/lib/actions/stories";
import { useRealtime } from "@/lib/realtime-client";
import { shortAgo } from "@/lib/utils/time";
import type { StoryViewerEntry } from "@/types/story";

type StoryViewersSheetProps = {
  storyId: string;
  views: number;
  likes: number;
  onClose: () => void;
};

export function StoryViewersSheet({
  storyId,
  views,
  likes,
  onClose,
}: StoryViewersSheetProps) {
  const [viewers, setViewers] = useState<StoryViewerEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  function load() {
    startTransition(async () => {
      const result = await loadStoryViewers({ storyId });
      startTransition(() => {
        if (result.ok) {
          setViewers(result.data);
          setError(null);
        } else setError(result.error.message);
      });
    });
  }

  const loadOnOpen = useEffectEvent(load);

  useEffect(() => {
    loadOnOpen();
  }, [storyId]);

  useRealtime((event) => {
    if (event.type === "story.viewed" && event.data.storyId === storyId) load();
  });

  return (
    <div
      className="absolute inset-0 z-30 flex items-end bg-black/40 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="story-viewers-title"
        className="flex max-h-[70%] w-full animate-sheet flex-col rounded-t-[26px] bg-card text-fg shadow-lg"
      >
        <header className="flex items-center gap-3 border-b border-line px-5 pt-4 pb-3">
          <h2 id="story-viewers-title" className="text-md font-semibold">
            Story activity
          </h2>
          <span className="flex items-center gap-1 text-sm text-muted">
            <EyeIcon size={15} /> {views}
          </span>
          <span className="flex items-center gap-1 text-sm text-muted">
            <HeartIcon size={15} /> {likes}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close story activity"
            className="ml-auto inline-grid size-8 place-items-center rounded-full text-muted hover:bg-raised hover:text-fg"
          >
            <XIcon size={16} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
          {error ? (
            <p className="px-2 py-6 text-center text-sm text-danger-text">
              {error}
            </p>
          ) : viewers === null ? (
            <ul className="skeleton-stage flex flex-col" aria-busy="true">
              {[0, 1, 2, 3].map((row) => (
                <li
                  key={row}
                  className="flex items-center gap-3 px-2 py-2.5"
                  style={stagger(row)}
                >
                  <Skeleton className="size-9 rounded-full" />
                  <Skeleton className="h-3.5 w-32" />
                </li>
              ))}
            </ul>
          ) : viewers.length === 0 ? (
            <p className="px-2 py-8 text-center text-sm text-muted">
              No views yet. They&apos;ll show up here as people watch.
            </p>
          ) : (
            <ul className="flex flex-col">
              {viewers.map((viewer) => (
                <li
                  key={viewer.person.id}
                  className="flex items-center gap-3 rounded-xl px-2 py-2"
                >
                  <Avatar
                    initials={viewer.person.initials}
                    tone={viewer.person.tone}
                    image={viewer.person.image}
                    size="md"
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-base font-medium">
                      {viewer.person.name}
                    </span>
                    <span className="truncate text-xs text-muted">
                      @{viewer.person.username} · {shortAgo(viewer.viewedAt)}
                    </span>
                  </span>
                  {viewer.liked ? (
                    <HeartIcon
                      size={18}
                      className="fill-[#ff3b5c] text-[#ff3b5c]"
                    />
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
