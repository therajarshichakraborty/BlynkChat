"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { ChevronLeftIcon } from "@/components/icons/chevron-left-icon";
import { ClockIcon } from "@/components/icons/clock-icon";
import { EyeIcon } from "@/components/icons/eye-icon";
import { HeartIcon } from "@/components/icons/heart-icon";
import { MessageCircleIcon } from "@/components/icons/message-circle-icon";
import { PauseIcon } from "@/components/icons/pause-icon";
import { PlayIcon } from "@/components/icons/play-icon";
import { TrashIcon } from "@/components/icons/trash-icon";
import { useTimeZone } from "@/components/shell/time-zone";
import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { deleteStory } from "@/lib/actions/stories";
import { useRealtime } from "@/lib/realtime-client";
import { cn } from "@/lib/utils/cn";
import { clipRange, fullDateTime, timeLeft } from "@/lib/utils/story-archive";
import type { ArchivedStory } from "@/types/story";
import { StoryCanvas } from "./story-canvas";
import { StoryViewersSheet } from "./story-viewers-sheet";

type StoryArchiveDetailProps = {
  story: ArchivedStory;
};

function Stat({
  icon,
  value,
  label,
}: {
  icon: ReactNode;
  value: number;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl bg-raised/60 px-3 py-3">
      <span className="flex items-center gap-1.5 text-lg font-semibold">
        {icon}
        {value}
      </span>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="min-w-0 text-right text-sm font-medium">{children}</dd>
    </div>
  );
}

export function StoryArchiveDetail({ story }: StoryArchiveDetailProps) {
  const router = useRouter();
  const timeZone = useTimeZone();
  const { show } = useToast();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [stats, setStats] = useState(story.stats);
  const [playing, setPlaying] = useState(false);
  const [showViewers, setShowViewers] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, startDeleting] = useTransition();

  useRealtime((event) => {
    if (event.type === "story.viewed" && event.data.storyId === story.id)
      setStats({ views: event.data.views, likes: event.data.likes });
  });

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio || !story.music) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    if (audio.src !== story.music.previewUrl)
      audio.src = story.music.previewUrl;
    if (
      audio.currentTime * 1000 < story.music.startMs ||
      audio.currentTime * 1000 >= story.music.startMs + story.music.clipMs
    )
      audio.currentTime = story.music.startMs / 1000;
    audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => show("This song can't be played right now."));
  }

  function removeStory() {
    startDeleting(async () => {
      const result = await deleteStory({ storyId: story.id });
      if (!result.ok) {
        show(result.error.message);
        return;
      }
      setConfirmDelete(false);
      show("Story deleted.", "success");
      router.replace("/stories/archive");
      router.refresh();
    });
  }

  return (
    <main id="main" className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10">
        <header className="flex items-center gap-3">
          <Link
            href={"/stories/archive" as Route}
            aria-label="Back to archive"
            className="inline-grid size-10 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-raised hover:text-fg"
          >
            <ChevronLeftIcon size={20} />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h1 className="text-2xl font-semibold">Story details</h1>
            <p className="truncate text-sm text-muted">
              {fullDateTime(story.createdAt, timeZone)}
            </p>
          </div>
        </header>

        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          <div className="relative mx-auto aspect-[9/16] w-full max-w-[340px] shrink-0 overflow-hidden rounded-[28px] shadow-lg ring-1 ring-line">
            <StoryCanvas
              body={story.body}
              gradient={story.gradient}
              font={story.font}
              align={story.align}
              music={story.music}
              mentions={story.mentions.map((mention) => mention.username)}
              reshared={story.reshared}
              resharedUnavailable={story.resharedUnavailable}
              playing={playing}
              className="relative h-full w-full"
            />
            {showViewers ? (
              <StoryViewersSheet
                storyId={story.id}
                views={stats.views}
                likes={stats.likes}
                onClose={() => setShowViewers(false)}
              />
            ) : null}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <div
              className={cn(
                "flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm",
                story.active
                  ? "border-accent-line bg-accent-soft text-accent-text"
                  : "border-line bg-card text-muted",
              )}
            >
              <ClockIcon size={17} />
              {story.active
                ? `Live now · disappears in ${timeLeft(story.expiresAt)}`
                : `Expired ${fullDateTime(story.expiresAt, timeZone)}`}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <Stat
                icon={<EyeIcon size={17} />}
                value={stats.views}
                label="Views"
              />
              <Stat
                icon={<HeartIcon size={17} />}
                value={stats.likes}
                label="Likes"
              />
              <Stat
                icon={<MessageCircleIcon size={17} />}
                value={story.replies}
                label="Replies"
              />
            </div>

            <Button
              variant="outline"
              block
              onClick={() => setShowViewers(true)}
              disabled={stats.views === 0}
            >
              <EyeIcon size={17} />
              {stats.views === 0
                ? "No one viewed this story"
                : "See who viewed"}
            </Button>

            {story.music ? (
              <div className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? "Pause song" : "Play song"}
                  className="inline-grid size-10 shrink-0 place-items-center rounded-full bg-accent-solid text-on-accent transition-transform active:scale-95"
                >
                  {playing ? <PauseIcon size={17} /> : <PlayIcon size={17} />}
                </button>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-base font-medium">
                    {story.music.title}
                  </span>
                  <span className="truncate text-sm text-muted">
                    {story.music.artist}
                  </span>
                </span>
                <audio
                  ref={audioRef}
                  preload="none"
                  onEnded={() => setPlaying(false)}
                  onPause={() => setPlaying(false)}
                  onTimeUpdate={(event) => {
                    const music = story.music;
                    if (!music) return;
                    const audio = event.currentTarget;
                    if (
                      audio.currentTime * 1000 >=
                      music.startMs + music.clipMs
                    )
                      audio.pause();
                  }}
                />
              </div>
            ) : null}

            <dl className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-card px-4">
              <DetailRow label="Posted">
                {fullDateTime(story.createdAt, timeZone)}
              </DetailRow>
              <DetailRow label={story.active ? "Expires" : "Expired"}>
                {fullDateTime(story.expiresAt, timeZone)}
              </DetailRow>
              {story.music ? (
                <DetailRow label="Song clip">
                  {clipRange(story.music.startMs, story.music.clipMs)}
                </DetailRow>
              ) : null}
              {story.mentions.length > 0 ? (
                <DetailRow label="Mentions">
                  {story.mentions
                    .map((mention) => `@${mention.username}`)
                    .join(", ")}
                </DetailRow>
              ) : null}
              {story.reshared ? (
                <DetailRow label="Reshared from">
                  @{story.reshared.author.username}
                </DetailRow>
              ) : null}
              <DetailRow label="Replies">
                {story.allowReplies ? "Allowed" : "Turned off"}
              </DetailRow>
              <DetailRow label="Resharing">
                {story.allowResharing ? "Allowed" : "Turned off"}
              </DetailRow>
            </dl>

            <Button
              variant="ghost"
              block
              onClick={() => setConfirmDelete(true)}
              className="text-danger-text"
            >
              <TrashIcon size={17} />
              Delete from archive
            </Button>
          </div>
        </div>
      </div>

      {confirmDelete ? (
        <Dialog
          labelledBy="delete-archived-story-title"
          onClose={() => setConfirmDelete(false)}
          dismissible={!deleting}
        >
          <DialogHeader
            id="delete-archived-story-title"
            title="Delete this story?"
            description={
              story.active
                ? "It disappears for everyone right away and is removed from your archive. This can't be undone."
                : "It's removed from your archive with its views and likes. This can't be undone."
            }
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
    </main>
  );
}
