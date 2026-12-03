"use client";

import { startTransition, useEffect, useEffectEvent, useState } from "react";
import { HeartIcon } from "@/components/icons/heart-icon";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton, stagger } from "@/components/ui/skeleton";
import { loadStoryViewers } from "@/lib/actions/stories";
import { useRealtime } from "@/lib/realtime-client";
import { shortAgo } from "@/lib/utils/time";
import type { StoryViewerEntry } from "@/types/story";

export function StoryViewersList({ storyId }: { storyId: string }) {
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

  if (error)
    return (
      <p className="px-2 py-6 text-center text-sm text-danger-text">{error}</p>
    );

  if (viewers === null)
    return (
      <ul className="skeleton-stage flex flex-col" aria-busy="true">
        {[0, 1, 2, 3].map((row) => (
          <li
            key={row}
            className="flex items-center gap-3 px-2 py-2.5"
            style={stagger(row)}
          >
            <Skeleton className="size-9 rounded-full" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-2.5 w-20" />
            </div>
          </li>
        ))}
      </ul>
    );

  if (viewers.length === 0)
    return (
      <p className="px-2 py-8 text-center text-sm text-pretty text-muted">
        No views yet. They&apos;ll show up here as people watch.
      </p>
    );

  return (
    <ul className="flex flex-col">
      {viewers.map((viewer) => (
        <li
          key={viewer.person.id}
          className="flex animate-rise items-center gap-3 rounded-xl px-2 py-2"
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
            <HeartIcon size={18} className="fill-[#c0392b] text-[#c0392b]" />
          ) : null}
        </li>
      ))}
    </ul>
  );
}
