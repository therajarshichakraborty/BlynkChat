"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import { loadStoryTray } from "@/lib/actions/stories";
import { useRealtime } from "@/lib/realtime-client";
import type { StoryTray } from "@/types/story";

const storyEvents = new Set(["story.created", "story.deleted", "resync"]);

export function useStoryTray(initial: StoryTray) {
  const [source, setSource] = useState(initial);
  const [tray, setTray] = useState(initial);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  if (source !== initial) {
    setSource(initial);
    setTray(initial);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  function refresh() {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      startTransition(async () => {
        const result = await loadStoryTray();
        if (result.ok) startTransition(() => setTray(result.data));
      });
    }, 200);
  }

  useRealtime((event) => {
    if (storyEvents.has(event.type)) refresh();
  });

  useEffect(() => {
    function onFocus() {
      if (document.visibilityState === "visible") refresh();
    }
    document.addEventListener("visibilitychange", onFocus);
    return () => document.removeEventListener("visibilitychange", onFocus);
  });

  return tray;
}
