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
import { MusicIcon } from "@/components/icons/music-icon";
import { PauseIcon } from "@/components/icons/pause-icon";
import { PlayIcon } from "@/components/icons/play-icon";
import { RepeatIcon } from "@/components/icons/repeat-icon";
import { SendIcon } from "@/components/icons/send-icon";
import { TrashIcon } from "@/components/icons/trash-icon";
import { VolumeIcon } from "@/components/icons/volume-icon";
import { VolumeOffIcon } from "@/components/icons/volume-off-icon";
import { XIcon } from "@/components/icons/x-icon";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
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
import { StoryViewersList } from "./story-viewers-list";
import { StoryViewersSheet } from "./story-viewers-sheet";

type StoryViewerProps = {
  data: AuthorStories;
  nextAuthorId: string | null;
};

const tapThresholdMs = 220;
const dashboardQuery = "(min-width: 48rem)";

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
  const [stopped, setStopped] = useState(false);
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
  const paused =
    holding || stopped || typing || sheetOpen || confirmDelete || hidden;
  const duration = story
    ? storyDurationMs(story.music?.clipMs ?? null, story.body)
    : 5000;

  const close = useCallback(() => {
    if (window.matchMedia(dashboardQuery).matches) router.push("/stories");
    else if (window.history.length > 1) router.back();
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
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      )
        return;
      if (event.key === "ArrowRight") next();
      else if (event.key === "ArrowLeft") previous();
      else if (event.key === "Escape") close();
      else if (event.key === " ") {
        event.preventDefault();
        setStopped((value) => !value);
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
  const subtitle = `${shortAgo(story.createdAt)} ago${
    story.reshared ? ` · shared from @${story.reshared.author.username}` : ""
  }`;
  const musicLabel = muted || audioBlocked ? "Unmute music" : "Mute music";

  function toggleMute() {
    setMuted((value) => (audioBlocked ? false : !value));
    setAudioBlocked(false);
  }

  return (
    <section
      className="flex min-w-0 flex-1 animate-fade-in overflow-hidden bg-[#0b0b0d] max-md:fixed max-md:inset-0 max-md:z-50 md:relative md:bg-transparent"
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
          "pointer-events-none absolute inset-0 hidden scale-110 opacity-[0.14] blur-[110px] transition-[background] duration-700 md:block",
          gradientClasses[story.gradient],
        )}
      />

      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="hidden items-center gap-3 border-b border-line/70 px-6 py-3 md:flex">
          <Avatar
            initials={data.author.initials}
            tone={data.author.tone}
            image={data.author.image}
            size="md"
            className="block leading-none"
          />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-md font-semibold">
              {data.mine ? "Your story" : data.author.name}
            </span>
            <span className="truncate text-xs text-muted">
              {subtitle} · {index + 1} of {stories.length}
            </span>
          </span>
          <span className="ml-auto flex items-center gap-1">
            <IconButton
              label={stopped ? "Play story" : "Pause story"}
              onClick={() => setStopped((value) => !value)}
            >
              {stopped ? <PlayIcon size={18} /> : <PauseIcon size={18} />}
            </IconButton>
            {story.music ? (
              <IconButton
                label={musicLabel}
                onClick={toggleMute}
                className={cn(audioBlocked && "animate-pulse bg-raised")}
              >
                {muted || audioBlocked ? (
                  <VolumeOffIcon size={19} />
                ) : (
                  <VolumeIcon size={19} />
                )}
              </IconButton>
            ) : null}
            <IconButton label="Close story" onClick={close}>
              <XIcon size={20} />
            </IconButton>
          </span>
        </header>

        <div className="flex min-h-0 flex-1 items-center justify-center md:gap-6 md:px-6 md:py-5">
          <button
            type="button"
            onClick={previous}
            disabled={!hasPrevious}
            aria-label="Previous story"
            className="hidden size-11 shrink-0 place-items-center rounded-full border border-line bg-card text-fg shadow-sm transition-[background-color,opacity,scale] duration-200 ease-spring hover:bg-surface active:scale-90 disabled:pointer-events-none disabled:opacity-0 md:grid"
          >
            <ChevronLeftIcon size={20} />
          </button>

          <div
            className={cn(
              "relative h-full w-full md:flex md:w-auto md:max-w-full md:flex-col md:items-center md:gap-4",
              inkClass(story.gradient),
            )}
          >
            <div className="absolute inset-0 overflow-hidden md:relative md:inset-auto md:aspect-[9/16] md:h-[calc(100%-3.75rem)] md:max-w-full md:rounded-[24px] md:shadow-[0_30px_80px_-32px_rgba(34,28,24,0.55)] md:ring-1 md:ring-black/5">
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
                playing={
                  Boolean(story.music) && !paused && !audioBlocked && !muted
                }
                stitched
                className="absolute inset-0 animate-fade-in pt-24 pb-32 md:pt-16 md:pb-16"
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
                  if (event.clientX - bounds.left < bounds.width / 3)
                    previous();
                  else next();
                }}
                onPointerLeave={() => setHolding(false)}
                onPointerCancel={() => setHolding(false)}
                onContextMenu={(event) => event.preventDefault()}
              />

              <div
                className={cn(
                  "pointer-events-none absolute inset-x-0 top-0 z-20 bg-linear-to-b from-(--story-top) to-transparent px-3 pt-[max(12px,env(safe-area-inset-top))] pb-10 text-(--story-ink) transition-opacity duration-300 md:pt-3.5 md:pb-6",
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
                <div className="pointer-events-auto mt-3 flex items-center gap-2.5 md:hidden">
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
                      {subtitle}
                    </span>
                  </span>
                  <span className="ml-auto flex items-center gap-1">
                    {story.music ? (
                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={musicLabel}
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

              {sheetOpen && story.stats ? (
                <StoryViewersSheet
                  storyId={story.id}
                  views={story.stats.views}
                  likes={story.stats.likes}
                  onClose={() => setSheetOpen(false)}
                />
              ) : null}
            </div>

            <div
              className={cn(
                "story-dock absolute inset-x-0 bottom-0 z-20 bg-linear-to-t from-(--story-bottom) to-transparent px-3 pt-12 pb-[max(14px,env(safe-area-inset-bottom))] text-(--story-ink) transition-opacity duration-300 md:static md:w-full md:bg-none md:p-0",
                holding && !typing && "max-md:opacity-0",
              )}
            >
              {data.mine ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSheetOpen(true)}
                    className="flex h-11 items-center gap-2 rounded-full bg-(--story-chip) px-4 text-sm font-medium backdrop-blur-md transition-colors hover:bg-(--story-chip-hover) xl:hidden"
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
                        story.liked &&
                          "scale-110 fill-[#c0392b] text-[#c0392b]",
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
          </div>

          <button
            type="button"
            onClick={next}
            disabled={!hasNext}
            aria-label="Next story"
            className="hidden size-11 shrink-0 place-items-center rounded-full border border-line bg-card text-fg shadow-sm transition-[background-color,opacity,scale] duration-200 ease-spring hover:bg-surface active:scale-90 disabled:pointer-events-none disabled:opacity-0 md:grid"
          >
            <ChevronRightIcon size={20} />
          </button>
        </div>
      </div>

      {data.mine && story.stats ? (
        <aside
          aria-labelledby="story-activity-title"
          className="relative hidden w-80 shrink-0 flex-col border-l border-line bg-surface/60 xl:flex"
        >
          <div className="flex flex-col gap-4 px-5 pt-5 pb-4">
            <h2
              id="story-activity-title"
              className="text-lg font-semibold tracking-tight"
            >
              Activity
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1 rounded-2xl border border-line bg-card p-3.5 shadow-xs">
                <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
                  <EyeIcon size={14} /> Views
                </span>
                <span className="text-2xl font-semibold tabular-nums">
                  {story.stats.views}
                </span>
              </div>
              <div className="flex flex-col gap-1 rounded-2xl border border-line bg-card p-3.5 shadow-xs">
                <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
                  <HeartIcon size={14} /> Likes
                </span>
                <span className="text-2xl font-semibold tabular-nums">
                  {story.stats.likes}
                </span>
              </div>
            </div>
            {story.music ? (
              <p className="flex items-center gap-2 rounded-xl bg-raised/70 px-3 py-2 text-xs text-muted">
                <MusicIcon size={14} />
                <span className="truncate">
                  {story.music.title} · {story.music.artist}
                </span>
              </p>
            ) : null}
          </div>
          <h3 className="border-t border-line px-5 pt-4 pb-1 text-2xs font-semibold tracking-wider text-muted uppercase">
            Seen by
          </h3>
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
            <StoryViewersList key={story.id} storyId={story.id} />
          </div>
        </aside>
      ) : null}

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
    </section>
  );
}
