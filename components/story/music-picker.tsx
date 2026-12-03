"use client";

import Image from "next/image";
import {
  startTransition,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { CheckIcon } from "@/components/icons/check-icon";
import { MusicIcon } from "@/components/icons/music-icon";
import { PauseIcon } from "@/components/icons/pause-icon";
import { PlayIcon } from "@/components/icons/play-icon";
import { XIcon } from "@/components/icons/x-icon";
import { Button } from "@/components/ui/button";
import { ChipButton } from "@/components/ui/chip-button";
import { SearchInput } from "@/components/ui/search-input";
import { Skeleton, stagger } from "@/components/ui/skeleton";
import { searchMusic } from "@/lib/actions/stories";
import { cn } from "@/lib/utils/cn";
import {
  defaultMusicClipMs,
  musicClipMinMs,
  musicClipPresets,
  musicPreviewMs,
  type MusicTrack,
} from "@/types/story";

export type PickedMusic = {
  track: MusicTrack;
  startMs: number;
  clipMs: number;
  custom: boolean;
};

type MusicPickerProps = {
  artists: string[];
  value: PickedMusic | null;
  onChange: (value: PickedMusic | null) => void;
  onClose: () => void;
};

const featured = "For you";

function playableMs(track: MusicTrack) {
  return Math.min(track.durationMs, musicPreviewMs);
}

function latestStart(track: MusicTrack, clipMs: number) {
  return Math.max(0, playableMs(track) - clipMs);
}

function clipLabel(clipMs: number) {
  return `${clipMs / 1000}s`;
}

function presetsFor(track: MusicTrack) {
  return musicClipPresets.filter((preset) => preset <= playableMs(track));
}

function rangeFill(value: number, min: number, max: number) {
  return max > min ? `${((value - min) / (max - min)) * 100}%` : "100%";
}

function clock(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function MusicPicker({
  artists,
  value,
  onChange,
  onClose,
}: MusicPickerProps) {
  const [query, setQuery] = useState("");
  const [artist, setArtist] = useState<string>(featured);
  const [tracks, setTracks] = useState<MusicTrack[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [picked, setPicked] = useState<PickedMusic | null>(value);
  const audioRef = useRef<HTMLAudioElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const ticket = useRef(0);

  function fetchTracks(nextQuery: string, nextArtist: string) {
    const current = ++ticket.current;
    startTransition(async () => {
      const result = await searchMusic(
        nextQuery.trim()
          ? { query: nextQuery }
          : nextArtist === featured
            ? { query: "" }
            : { query: "", artist: nextArtist },
      );
      if (current !== ticket.current) return;
      startTransition(() => {
        if (result.ok) setTracks(result.data);
        else setError(result.error.message);
      });
    });
  }

  function load(nextQuery: string, nextArtist: string) {
    setTracks(null);
    setError(null);
    fetchTracks(nextQuery, nextArtist);
  }

  const loadInitial = useEffectEvent(() => fetchTracks("", featured));

  useEffect(() => {
    loadInitial();
    const audio = audioRef.current;
    return () => {
      clearTimeout(timer.current);
      audio?.pause();
    };
  }, []);

  function play(track: MusicTrack, startMs = 0) {
    const audio = audioRef.current;
    if (!audio) return;
    if (playingId === track.id && startMs === 0 && !audio.paused) {
      audio.pause();
      setPlayingId(null);
      return;
    }
    audio.src = track.previewUrl;
    audio.currentTime = startMs / 1000;
    void audio
      .play()
      .then(() => setPlayingId(track.id))
      .catch(() => setPlayingId(null));
  }

  function choose(track: MusicTrack) {
    const preferred = picked?.clipMs ?? defaultMusicClipMs;
    const clipMs = Math.min(preferred, playableMs(track));
    const next = {
      track,
      startMs: 0,
      clipMs,
      custom:
        (picked?.custom ?? false) ||
        !presetsFor(track).some((preset) => preset === clipMs),
    };
    setPicked(next);
    play(track, 0);
  }

  function handleQuery(next: string) {
    setQuery(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => load(next, artist), 300);
  }

  function pickArtist(next: string) {
    setArtist(next);
    setQuery("");
    load("", next);
  }

  function pickPreset(clipMs: number) {
    if (!picked) return;
    const startMs = Math.min(picked.startMs, latestStart(picked.track, clipMs));
    setPicked({ ...picked, clipMs, startMs, custom: false });
    play(picked.track, startMs);
  }

  function pickCustom() {
    if (!picked) return;
    setPicked({ ...picked, custom: true });
  }

  function moveCustomStart(startMs: number) {
    if (!picked) return;
    const endMs = Math.max(
      picked.startMs + picked.clipMs,
      startMs + musicClipMinMs,
    );
    setPicked({ ...picked, startMs, clipMs: endMs - startMs });
  }

  function moveCustomEnd(endMs: number) {
    if (!picked) return;
    setPicked({ ...picked, clipMs: endMs - picked.startMs });
  }

  const presets = picked ? presetsFor(picked.track) : [];
  const playable = picked ? playableMs(picked.track) : 0;

  const maxStart = picked ? latestStart(picked.track, picked.clipMs) : 0;

  return (
    <div
      className="absolute inset-0 z-40 flex items-end bg-black/45 backdrop-blur-[2px] md:items-center md:justify-center"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <audio
        ref={audioRef}
        preload="none"
        onEnded={() => setPlayingId(null)}
        onTimeUpdate={(event) => {
          if (!picked || playingId !== picked.track.id) return;
          const audio = event.currentTarget;
          if (audio.currentTime * 1000 >= picked.startMs + picked.clipMs) {
            audio.pause();
            setPlayingId(null);
          }
        }}
      />
      <section
        aria-labelledby="music-picker-title"
        className="flex h-[82%] w-full animate-sheet flex-col overflow-hidden rounded-t-[26px] bg-card text-fg shadow-lg md:h-[min(80dvh,720px)] md:max-w-md md:rounded-[26px]"
      >
        <header className="flex items-center gap-3 px-5 pt-4 pb-3">
          <span className="inline-grid size-9 place-items-center rounded-full bg-accent-soft text-accent-text">
            <MusicIcon size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="music-picker-title" className="text-md font-semibold">
              Add music
            </h2>
            <p className="truncate text-xs text-muted">
              Bangla bands, Ray, Piku and the golden era.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close music"
            className="inline-grid size-9 place-items-center rounded-full text-muted hover:bg-raised hover:text-fg"
          >
            <XIcon size={18} />
          </button>
        </header>
        <div className="flex flex-col gap-3 px-5 pb-3">
          <SearchInput
            label="Search songs"
            placeholder="Search songs or artists"
            value={query}
            onChange={(event) => handleQuery(event.target.value)}
          />
          <div className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none]">
            <div className="flex gap-2">
              {[featured, ...artists].map((name) => (
                <ChipButton
                  key={name}
                  active={!query && artist === name}
                  onClick={() => pickArtist(name)}
                >
                  {name}
                </ChipButton>
              ))}
            </div>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto border-t border-line px-2 py-2">
          {error ? (
            <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
              <p className="text-sm text-danger-text">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => load(query, artist)}
              >
                Try again
              </Button>
            </div>
          ) : tracks === null ? (
            <ul className="skeleton-stage flex flex-col" aria-busy="true">
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <li
                  key={row}
                  className="flex items-center gap-3 px-3 py-2"
                  style={stagger(row)}
                >
                  <Skeleton className="size-12 rounded-xl" />
                  <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-3.5 w-2/5" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                </li>
              ))}
            </ul>
          ) : tracks.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-muted">
              No songs found. Try another name.
            </p>
          ) : (
            <ul className="flex flex-col">
              {tracks.map((track) => {
                const selected = picked?.track.id === track.id;
                const playing = playingId === track.id;
                return (
                  <li key={track.id}>
                    <div
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2 transition-colors",
                        selected ? "bg-accent-soft" : "hover:bg-raised/70",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => play(track)}
                        aria-label={
                          playing
                            ? `Pause ${track.title}`
                            : `Preview ${track.title}`
                        }
                        className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-raised"
                      >
                        {track.artworkUrl ? (
                          <Image
                            src={track.artworkUrl}
                            alt=""
                            width={48}
                            height={48}
                            unoptimized
                            className="size-12 object-cover"
                          />
                        ) : null}
                        <span className="absolute inset-0 grid place-items-center bg-black/30 text-white">
                          {playing ? (
                            <PauseIcon size={16} />
                          ) : (
                            <PlayIcon size={16} />
                          )}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => choose(track)}
                        className="flex min-w-0 flex-1 flex-col text-left"
                      >
                        <span className="truncate text-base font-medium">
                          {track.title}
                        </span>
                        <span className="truncate text-sm text-muted">
                          {track.artist}
                        </span>
                      </button>
                      {selected ? (
                        <span className="inline-grid size-7 shrink-0 animate-pop place-items-center rounded-full bg-accent-solid text-on-accent">
                          <CheckIcon size={14} />
                        </span>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {picked ? (
          <footer className="flex flex-col gap-3 border-t border-line bg-surface/70 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="min-w-0 flex-1 truncate text-sm">
                <span className="font-semibold">{picked.track.title}</span>
                <span className="text-muted"> · {picked.track.artist}</span>
              </span>
              <span className="text-xs text-muted tabular-nums">
                {clock(picked.startMs)}–{clock(picked.startMs + picked.clipMs)}
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <span
                id="music-clip-length"
                className="text-xs font-medium text-muted"
              >
                How long it plays
              </span>
              <div
                role="group"
                aria-labelledby="music-clip-length"
                className="flex flex-wrap gap-1.5"
              >
                {presets.map((preset) => (
                  <ChipButton
                    key={preset}
                    active={!picked.custom && picked.clipMs === preset}
                    onClick={() => pickPreset(preset)}
                  >
                    {clipLabel(preset)}
                  </ChipButton>
                ))}
                <ChipButton active={picked.custom} onClick={pickCustom}>
                  Custom
                </ChipButton>
              </div>
            </div>
            {picked.custom ? (
              <div className="flex flex-col gap-2.5">
                <label className="flex flex-col gap-1.5">
                  <span className="flex justify-between text-xs font-medium text-muted">
                    <span>Starts at</span>
                    <span className="tabular-nums">
                      {clock(picked.startMs)}
                    </span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={playable - musicClipMinMs}
                    step={500}
                    value={picked.startMs}
                    onChange={(event) =>
                      moveCustomStart(Number(event.target.value))
                    }
                    onPointerUp={() => play(picked.track, picked.startMs)}
                    onKeyUp={() => play(picked.track, picked.startMs)}
                    className="range w-full"
                    style={{
                      ["--range-fill" as string]: rangeFill(
                        picked.startMs,
                        0,
                        playable - musicClipMinMs,
                      ),
                    }}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="flex justify-between text-xs font-medium text-muted">
                    <span>Ends at</span>
                    <span className="tabular-nums">
                      {clock(picked.startMs + picked.clipMs)}
                    </span>
                  </span>
                  <input
                    type="range"
                    min={picked.startMs + musicClipMinMs}
                    max={playable}
                    step={500}
                    value={picked.startMs + picked.clipMs}
                    onChange={(event) =>
                      moveCustomEnd(Number(event.target.value))
                    }
                    onPointerUp={() => play(picked.track, picked.startMs)}
                    onKeyUp={() => play(picked.track, picked.startMs)}
                    className="range w-full"
                    style={{
                      ["--range-fill" as string]: rangeFill(
                        picked.startMs + picked.clipMs,
                        picked.startMs + musicClipMinMs,
                        playable,
                      ),
                    }}
                  />
                </label>
              </div>
            ) : maxStart > 0 ? (
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted">
                  Choose the part that plays
                </span>
                <input
                  type="range"
                  min={0}
                  max={maxStart}
                  step={500}
                  value={picked.startMs}
                  onChange={(event) =>
                    setPicked({
                      ...picked,
                      startMs: Number(event.target.value),
                    })
                  }
                  onPointerUp={() => play(picked.track, picked.startMs)}
                  onKeyUp={() => play(picked.track, picked.startMs)}
                  className="range w-full"
                  style={{
                    ["--range-fill" as string]: rangeFill(
                      picked.startMs,
                      0,
                      maxStart,
                    ),
                  }}
                />
              </label>
            ) : null}
            <div className="flex gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  onChange(null);
                  onClose();
                }}
              >
                {value ? "Remove music" : "Cancel"}
              </Button>
              <Button
                className="ml-auto"
                onClick={() => {
                  onChange(picked);
                  onClose();
                }}
              >
                Use this song
              </Button>
            </div>
          </footer>
        ) : null}
      </section>
    </div>
  );
}
