"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { ChevronLeftIcon } from "@/components/icons/chevron-left-icon";
import { ChevronRightIcon } from "@/components/icons/chevron-right-icon";
import { EyeIcon } from "@/components/icons/eye-icon";
import { HeartIcon } from "@/components/icons/heart-icon";
import { RepeatIcon } from "@/components/icons/repeat-icon";
import { SendIcon } from "@/components/icons/send-icon";
import { TrashIcon } from "@/components/icons/trash-icon";
import { VolumeIcon } from "@/components/icons/volume-icon";
import { VolumeOffIcon } from "@/components/icons/volume-off-icon";
import { XIcon } from "@/components/icons/x-icon";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import {
  deleteStory,
  likeStory,
  replyToStory,
  viewStory,
} from "@/lib/actions/stories";
import { useRealtime } from "@/lib/realtime-client";
import { cn } from "@/lib/utils/cn";
import {
  gradientClasses,
  inkClass,
  storyDurationMs,
} from "@/lib/utils/story-style";
import { shortAgo } from "@/lib/utils/time";
import type { AuthorStories, StoryItem } from "@/types/story";
import { StoryCanvas } from "./story-canvas";
import { StoryViewersSheet } from "./story-viewers-sheet";

type StoryViewerProps = {
  data: AuthorStories;
  nextAuthorId: string | null;
};

const tapThresholdMs = 220;

function firstUnseenIndex(stories: StoryItem[]) {
  const index = stories.findIndex((story) => !story.seen);
  return index === -1 ? 0 : index;
}

function newClientId() {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function StoryViewer({ data, nextAuthorId }: StoryViewerProps) {
  const router = useRouter();
  const { show } = useToast();
  const [stories, setStories] = useState(data.stories);
  const [index, setIndex] = useState(() =>
    data.mine ? 0 : firstUnseenIndex(data.stories),
  );
  const [restart, setRestart] = useState(0);
  const [holding, setHolding] = useState(false);
  const [typing, setTyping] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [muted, setMuted] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [reply, setReply] = useState("");
  const [sending, startSending] = useTransition();
  const [deleting, startDeleting] = useTransition();
  const audioRef = useRef<HTMLAudioElement>(null);
  const pressedAt = useRef(0);
  const viewed = useRef(new Set<string>());

  const story = stories[index];
  const paused = holding || typing || sheetOpen || confirmDelete || hidden;
  const duration = story
    ? storyDurationMs(story.music?.clipMs ?? null, story.body)
    : 5000;

  const close = useCallback(() => {
    if (window.history.length > 1) router.back();
    else router.push("/stories");
  }, [router]);

  const next = useCallback(() => {
    if (index < stories.length - 1) {
      setIndex(index + 1);
      return;
    }
    if (nextAuthorId) router.replace(`/stories/${nextAuthorId}` as Route);
    else close();
  }, [close, index, nextAuthorId, router, stories.length]);

  const previous = useCallback(() => {
    if (index > 0) setIndex(index - 1);
    else setRestart((value) => value + 1);
  }, [index]);

  useEffect(() => {
    function onVisibility() {
      setHidden(document.visibilityState !== "visible");
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === "ArrowRight") next();
      else if (event.key === "ArrowLeft") previous();
      else if (event.key === "Escape") close();
      else if (event.key === " ") {
        event.preventDefault();
        setHolding((value) => !value);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, next, previous]);

  useEffect(() => {
    if (!story || data.mine || viewed.current.has(story.id)) return;
    viewed.current.add(story.id);
    void viewStory({ storyId: story.id });
  }, [data.mine, story]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!story?.music) {
      audio.pause();
      return;
    }
    if (audio.src !== story.music.previewUrl)
      audio.src = story.music.previewUrl;
    audio.currentTime = story.music.startMs / 1000;
  }, [story?.id, story?.music, restart]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !story?.music) return;
    audio.muted = muted;
    if (paused) {
      audio.pause();
      return;
    }
    audio
      .play()
      .then(() => setAudioBlocked(false))
      .catch(() => setAudioBlocked(true));
  }, [paused, muted, story?.id, story?.music, restart]);

  useRealtime((event) => {
    if (event.type === "story.viewed" && data.mine)
      setStories((current) =>
        current.map((item) =>
          item.id === event.data.storyId && item.stats
            ? {
                ...item,
                stats: { views: event.data.views, likes: event.data.likes },
              }
            : item,
        ),
      );
    if (
      event.type === "story.deleted" &&
      event.data.authorId === data.author.id &&
      !data.mine
    ) {
      setStories((current) => {
        const remaining = current.filter(
          (item) => item.id !== event.data.storyId,
        );
        if (remaining.length === 0) close();
        return remaining;
      });
      setIndex((value) => Math.max(0, Math.min(value, stories.length - 2)));
    }
  });

  if (!story) return null;

  function toggleLike() {
    if (!story) return;
    const liked = !story.liked;
    const target = story.id;
    setStories((current) =>
      current.map((item) => (item.id === target ? { ...item, liked } : item)),
    );
    void likeStory({ storyId: target, liked }).then((result) => {
      if (result.ok) return;
      show(result.error.message);
      setStories((current) =>
        current.map((item) =>
          item.id === target ? { ...item, liked: !liked } : item,
        ),
      );
    });
  }

  function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = reply.trim();
    if (!body || !story) return;
    const target = story.id;
    startSending(async () => {
      const result = await replyToStory({
        storyId: target,
        body,
        clientId: newClientId(),
      });
      if (result.ok) {
        setReply("");
        setTyping(false);
        show(`Reply sent to ${data.author.name.split(" ")[0]}.`, "success");
      } else show(result.error.message);
    });
  }

  function removeStory() {
    if (!story) return;
    const target = story.id;
    startDeleting(async () => {
      const result = await deleteStory({ storyId: target });
      if (!result.ok) {
        show(result.error.message);
        return;
      }
      setConfirmDelete(false);
      const remaining = stories.filter((item) => item.id !== target);
      if (remaining.length === 0) {
        close();
        return;
      }
      setStories(remaining);
      setIndex(Math.min(index, remaining.length - 1));
      show("Story deleted.", "success");
    });
  }

  const hasPrevious = index > 0;
  const hasNext = index < stories.length - 1 || nextAuthorId !== null;

  return (
    <div
      className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center overflow-hidden bg-[#0b0b0d]"
      role="dialog"
      aria-modal="true"
      aria-label={`${data.author.name}'s story`}
    >
      <audio
        ref={audioRef}
        preload="auto"
        loop
        onTimeUpdate={(event) => {
          const music = story?.music;
          if (!music) return;
          const audio = event.currentTarget;
          if (audio.currentTime * 1000 >= music.startMs + music.clipMs)
            audio.currentTime = music.startMs / 1000;
        }}
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 hidden scale-125 opacity-45 blur-[90px] transition-[background] duration-700 md:block",
          gradientClasses[story.gradient],
        )}
      />

      <button
        type="button"
        onClick={previous}
        disabled={!hasPrevious}
        aria-label="Previous story"
        className="relative z-30 mr-5 hidden size-11 shrink-0 place-items-center rounded-full bg-white/12 text-white backdrop-blur-md transition-[background-color,opacity,scale] duration-200 ease-spring hover:bg-white/22 active:scale-90 disabled:pointer-events-none disabled:opacity-0 md:grid"
      >
        <ChevronLeftIcon size={22} />
      </button>

      <div
        className={cn(
          "relative h-full w-full overflow-hidden md:h-[min(92dvh,900px)] md:w-auto md:max-w-[calc(100vw-10rem)] md:aspect-[9/16] md:rounded-[28px] md:shadow-[0_40px_120px_-30px_rgba(0,0,0,0.85)] md:ring-1 md:ring-white/10",
          inkClass(story.gradient),
        )}
      >
        <StoryCanvas
          key={story.id}
          body={story.body}
          gradient={story.gradient}
          font={story.font}
          align={story.align}
          music={story.music}
          mentions={story.mentions.map((mention) => mention.username)}
          reshared={story.reshared}
          resharedUnavailable={story.resharedUnavailable}
          playing={Boolean(story.music) && !paused && !audioBlocked && !muted}
          className="absolute inset-0 animate-fade-in pt-24 pb-32"
        />

        <div
          className="absolute inset-0 z-10 touch-manipulation select-none"
          onPointerDown={() => {
            pressedAt.current = Date.now();
            setHolding(true);
          }}
          onPointerUp={(event) => {
            setHolding(false);
            if (Date.now() - pressedAt.current > tapThresholdMs) return;
            const bounds = event.currentTarget.getBoundingClientRect();
            if (event.clientX - bounds.left < bounds.width / 3) previous();
            else next();
          }}
          onPointerLeave={() => setHolding(false)}
          onPointerCancel={() => setHolding(false)}
          onContextMenu={(event) => event.preventDefault()}
        />

        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 z-20 bg-linear-to-b from-(--story-top) to-transparent px-3 pt-[max(12px,env(safe-area-inset-top))] pb-10 text-(--story-ink) transition-opacity duration-300",
            holding && "opacity-0",
          )}
        >
          <div className="flex gap-1" aria-hidden="true">
            {stories.map((item, position) => (
              <span
                key={item.id}
                className="h-[2.5px] flex-1 overflow-hidden rounded-full bg-(--story-track)"
              >
                {position < index ? (
                  <span className="block h-full w-full rounded-full bg-(--story-ink)" />
                ) : position === index ? (
                  <span
                    key={`${item.id}:${restart}`}
                    className="story-progress block h-full w-full origin-left rounded-full bg-(--story-ink)"
                    style={{
                      ["--story-duration" as string]: `${duration}ms`,
                      animationPlayState: paused ? "paused" : "running",
                    }}
                    onAnimationEnd={next}
                  />
                ) : null}
              </span>
            ))}
          </div>
          <div className="pointer-events-auto mt-3 flex items-center gap-2.5">
            <Avatar
              initials={data.author.initials}
              tone={data.author.tone}
              image={data.author.image}
              size="md"
              className="block leading-none"
            />
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-base font-semibold">
                {data.mine ? "Your story" : data.author.name}
              </span>
              <span className="truncate text-xs text-(--story-ink-soft)">
                {shortAgo(story.createdAt)}
                {story.reshared
                  ? ` · shared from @${story.reshared.author.username}`
                  : ""}
              </span>
            </span>
            <span className="ml-auto flex items-center gap-1">
              {story.music ? (
                <button
                  type="button"
                  onClick={() => {
                    setMuted((value) => (audioBlocked ? false : !value));
                    setAudioBlocked(false);
                  }}
                  aria-label={
                    muted || audioBlocked ? "Unmute music" : "Mute music"
                  }
                  className={cn(
                    "inline-grid size-10 place-items-center rounded-full transition-colors hover:bg-(--story-chip)",
                    audioBlocked && "animate-pulse bg-(--story-chip)",
                  )}
                >
                  {muted || audioBlocked ? (
                    <VolumeOffIcon size={20} />
                  ) : (
                    <VolumeIcon size={20} />
                  )}
                </button>
              ) : null}
              <button
                type="button"
                onClick={close}
                aria-label="Close story"
                className="inline-grid size-10 place-items-center rounded-full transition-colors hover:bg-(--story-chip)"
              >
                <XIcon size={22} />
              </button>
            </span>
          </div>
        </div>

        <div
          className={cn(
            "absolute inset-x-0 bottom-0 z-20 bg-linear-to-t from-(--story-bottom) to-transparent px-3 pt-12 pb-[max(14px,env(safe-area-inset-bottom))] text-(--story-ink) transition-opacity duration-300",
            holding && !typing && "opacity-0",
          )}
        >
          {data.mine ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                className="flex h-11 items-center gap-2 rounded-full bg-(--story-chip) px-4 text-sm font-medium backdrop-blur-md transition-colors hover:bg-(--story-chip-hover)"
              >
                <EyeIcon size={17} />
                {story.stats?.views ?? 0} views
                <span className="mx-0.5 opacity-50">·</span>
                <HeartIcon size={16} />
                {story.stats?.likes ?? 0}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label="Delete story"
                className="ml-auto inline-grid size-11 place-items-center rounded-full bg-(--story-chip) backdrop-blur-md transition-colors hover:bg-(--story-chip-hover)"
              >
                <TrashIcon size={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              {story.allowReplies ? (
                <form onSubmit={sendReply} className="flex min-w-0 flex-1">
                  <label htmlFor="story-reply" className="sr-only">
                    Reply to {data.author.name}
                  </label>
                  <input
                    id="story-reply"
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    onFocus={() => setTyping(true)}
                    onBlur={() => setTyping(reply.trim().length > 0)}
                    maxLength={4000}
                    placeholder={`Reply to ${data.author.name.split(" ")[0]}…`}
                    autoComplete="off"
                    enterKeyHint="send"
                    className="h-11 min-w-0 flex-1 rounded-full border border-(--story-line) bg-(--story-chip) px-4 text-base text-(--story-ink) backdrop-blur-md outline-none placeholder:text-(--story-ink-soft) focus:border-(--story-ink)"
                  />
                  {reply.trim() ? (
                    <button
                      type="submit"
                      disabled={sending}
                      aria-label="Send reply"
                      className="ml-2 inline-grid size-11 shrink-0 animate-pop place-items-center rounded-full bg-(--story-solid) text-(--story-on-solid) disabled:opacity-60"
                    >
                      <SendIcon size={18} />
                    </button>
                  ) : null}
                </form>
              ) : (
                <p className="flex-1 px-1 text-sm text-(--story-ink-soft)">
                  Replies are turned off.
                </p>
              )}
              <button
                type="button"
                onClick={toggleLike}
                aria-pressed={story.liked}
                aria-label={story.liked ? "Unlike story" : "Like story"}
                className="inline-grid size-11 shrink-0 place-items-center rounded-full transition-transform duration-200 ease-spring active:scale-90"
              >
                <HeartIcon
                  size={26}
                  className={cn(
                    "transition-[fill,color,scale] duration-300 ease-spring",
                    story.liked && "scale-110 fill-[#ff3b5c] text-[#ff3b5c]",
                  )}
                />
              </button>
              {story.allowResharing ? (
                <Link
                  href={`/stories/new?reshare=${story.id}` as Route}
                  aria-label="Add to your story"
                  title="Add to your story"
                  className="inline-grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-(--story-chip)"
                >
                  <RepeatIcon size={22} />
                </Link>
              ) : null}
            </div>
          )}
        </div>

        {sheetOpen && story.stats ? (
          <StoryViewersSheet
            storyId={story.id}
            views={story.stats.views}
            likes={story.stats.likes}
            onClose={() => setSheetOpen(false)}
          />
        ) : null}
      </div>

      <button
        type="button"
        onClick={next}
        disabled={!hasNext}
        aria-label="Next story"
        className="relative z-30 ml-5 hidden size-11 shrink-0 place-items-center rounded-full bg-white/12 text-white backdrop-blur-md transition-[background-color,opacity,scale] duration-200 ease-spring hover:bg-white/22 active:scale-90 disabled:pointer-events-none disabled:opacity-0 md:grid"
      >
        <ChevronRightIcon size={22} />
      </button>

      {confirmDelete ? (
        <Dialog
          labelledBy="delete-story-title"
          onClose={() => setConfirmDelete(false)}
          dismissible={!deleting}
        >
          <DialogHeader
            id="delete-story-title"
            title="Delete this story?"
            description="It disappears for everyone right away. This can't be undone."
            onClose={() => setConfirmDelete(false)}
            closeDisabled={deleting}
          />
          <DialogFooter className="justify-end">
            <Button
              variant="ghost"
              onClick={() => setConfirmDelete(false)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={removeStory} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </Dialog>
      ) : null}
    </div>
  );
}
