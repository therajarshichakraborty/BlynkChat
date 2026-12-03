"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { AlignCenterIcon } from "@/components/icons/align-center-icon";
import { AlignLeftIcon } from "@/components/icons/align-left-icon";
import { AtSignIcon } from "@/components/icons/at-sign-icon";
import { MusicIcon } from "@/components/icons/music-icon";
import { TypeIcon } from "@/components/icons/type-icon";
import { XIcon } from "@/components/icons/x-icon";
import { Avatar } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/toast";
import {
  createStory,
  findMentionCandidates,
  reshareStory,
} from "@/lib/actions/stories";
import { cn } from "@/lib/utils/cn";
import {
  fontClasses,
  fontLabels,
  gradientClasses,
  gradientLabels,
  storyTextSize,
} from "@/lib/utils/story-style";
import { storyBodyLimit, storyCaptionLimit } from "@/lib/validation/stories";
import type { PersonView } from "@/types/conversation";
import type { SenderView } from "@/types/message";
import {
  storyFonts,
  storyGradients,
  type StoryAlign,
  type StoryCard,
  type StoryFont,
  type StoryGradient,
} from "@/types/story";
import { MusicPicker, type PickedMusic } from "./music-picker";
import { MusicSticker } from "./music-sticker";
import { ResharedCard, StorySurface } from "./story-canvas";

type StoryComposerProps = {
  me: SenderView;
  artists: string[];
  reshare: StoryCard | null;
};

const mentionAtCaret = /(?:^|\s)@([a-z0-9_]{0,20})$/i;

function ToolButton({
  label,
  active = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cn(
        "inline-grid size-11 place-items-center rounded-full backdrop-blur-md transition-[background-color,color,scale] duration-200 ease-spring active:scale-90",
        active
          ? "bg-(--story-solid) text-(--story-on-solid)"
          : "bg-(--story-chip) text-(--story-ink) hover:bg-(--story-chip-hover)",
      )}
    >
      {children}
    </button>
  );
}

function TogglePill({
  label,
  on,
  onToggle,
}: {
  label: string;
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium backdrop-blur-md transition-colors",
        on
          ? "bg-(--story-solid) text-(--story-on-solid)"
          : "bg-(--story-chip) text-(--story-ink-soft)",
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          on ? "bg-[#22c55e]" : "bg-current opacity-50",
        )}
      />
      {label} {on ? "on" : "off"}
    </button>
  );
}

export function StoryComposer({ me, artists, reshare }: StoryComposerProps) {
  const router = useRouter();
  const { show } = useToast();
  const [body, setBody] = useState("");
  const [gradient, setGradient] = useState<StoryGradient>(
    reshare?.gradient ?? "paper",
  );
  const [font, setFont] = useState<StoryFont>("clean");
  const [align, setAlign] = useState<StoryAlign>("center");
  const [allowReplies, setAllowReplies] = useState(true);
  const [allowResharing, setAllowResharing] = useState(true);
  const [music, setMusic] = useState<PickedMusic | null>(null);
  const [pickingMusic, setPickingMusic] = useState(false);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<PersonView[]>([]);
  const [posting, startPosting] = useTransition();
  const textRef = useRef<HTMLTextAreaElement>(null);
  const mentionTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const limit = reshare ? storyCaptionLimit : storyBodyLimit;
  const canPost = reshare ? true : body.trim().length > 0;

  useEffect(() => {
    textRef.current?.focus();
    return () => clearTimeout(mentionTimer.current);
  }, []);

  function close() {
    if (window.history.length > 1) router.back();
    else router.push("/stories");
  }

  function lookupMentions(query: string) {
    clearTimeout(mentionTimer.current);
    mentionTimer.current = setTimeout(() => {
      startTransition(async () => {
        const result = await findMentionCandidates({ query });
        if (result.ok) startTransition(() => setCandidates(result.data));
      });
    }, 150);
  }

  function handleText(value: string, caret: number) {
    setBody(value);
    const match = mentionAtCaret.exec(value.slice(0, caret));
    if (match) {
      const query = match[1] ?? "";
      setMentionQuery(query);
      if (query.length > 0) lookupMentions(query);
      else setCandidates([]);
    } else {
      setMentionQuery(null);
      setCandidates([]);
    }
  }

  function insertMention(person: PersonView) {
    const field = textRef.current;
    const caret = field?.selectionStart ?? body.length;
    const before = body.slice(0, caret).replace(/@([a-z0-9_]*)$/i, "");
    const after = body.slice(caret);
    const next = `${before}@${person.username} ${after}`.slice(0, limit);
    setBody(next);
    setMentionQuery(null);
    setCandidates([]);
    requestAnimationFrame(() => {
      const position = before.length + person.username.length + 2;
      field?.focus();
      field?.setSelectionRange(position, position);
    });
  }

  function startMention() {
    const field = textRef.current;
    const caret = field?.selectionStart ?? body.length;
    const spacer = caret > 0 && !/\s$/.test(body.slice(0, caret)) ? " " : "";
    const next = `${body.slice(0, caret)}${spacer}@${body.slice(caret)}`;
    if (next.length > limit) return;
    setBody(next);
    setMentionQuery("");
    requestAnimationFrame(() => {
      const position = caret + spacer.length + 1;
      field?.focus();
      field?.setSelectionRange(position, position);
    });
  }

  function cycleFont() {
    const index = storyFonts.indexOf(font);
    setFont(storyFonts[(index + 1) % storyFonts.length] ?? "clean");
  }

  function post() {
    startPosting(async () => {
      const result = reshare
        ? await reshareStory({ storyId: reshare.id, caption: body })
        : await createStory({
            body,
            gradient,
            font,
            align,
            allowReplies,
            allowResharing,
            music: music
              ? {
                  trackId: music.track.id,
                  startMs: music.startMs,
                  clipMs: music.clipMs,
                }
              : undefined,
          });
      if (!result.ok) {
        show(result.error.message);
        return;
      }
      show(reshare ? "Added to your story." : "Your story is live.", "success");
      router.replace(`/stories/${me.id}` as Route);
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center overflow-hidden bg-[#0b0b0d]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-composer-title"
    >
      <h1 id="story-composer-title" className="sr-only">
        {reshare ? "Add to your story" : "Create a story"}
      </h1>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 hidden scale-125 opacity-45 blur-[90px] transition-[background] duration-700 md:block",
          gradientClasses[gradient],
        )}
      />
      <StorySurface
        gradient={gradient}
        className="relative flex h-full w-full flex-col text-(--story-ink) md:h-[min(92dvh,900px)] md:w-auto md:max-w-[calc(100vw-4rem)] md:aspect-[9/16] md:rounded-[28px] md:shadow-[0_40px_120px_-30px_rgba(0,0,0,0.85)] md:ring-1 md:ring-white/10"
      >
        <header className="flex items-center gap-2 px-3 pt-[max(12px,env(safe-area-inset-top))]">
          <ToolButton label="Discard" onClick={close}>
            <XIcon size={20} />
          </ToolButton>
          <div className="ml-auto flex items-center gap-2">
            {reshare ? null : (
              <>
                <ToolButton
                  label={`Font: ${fontLabels[font]}`}
                  onClick={cycleFont}
                >
                  <TypeIcon size={19} />
                </ToolButton>
                <ToolButton
                  label={align === "center" ? "Align left" : "Align center"}
                  onClick={() =>
                    setAlign(align === "center" ? "left" : "center")
                  }
                >
                  {align === "center" ? (
                    <AlignCenterIcon size={19} />
                  ) : (
                    <AlignLeftIcon size={19} />
                  )}
                </ToolButton>
                <ToolButton
                  label="Add music"
                  active={music !== null}
                  onClick={() => setPickingMusic(true)}
                >
                  <MusicIcon size={19} />
                </ToolButton>
              </>
            )}
            <ToolButton label="Mention someone" onClick={startMention}>
              <AtSignIcon size={19} />
            </ToolButton>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-7 py-6">
          {reshare ? <ResharedCard card={reshare} /> : null}
          <label htmlFor="story-text" className="sr-only">
            {reshare ? "Add a caption" : "Story text"}
          </label>
          <textarea
            id="story-text"
            ref={textRef}
            value={body}
            maxLength={limit}
            rows={1}
            placeholder={reshare ? "Add a caption…" : "Type something…"}
            onChange={(event) =>
              handleText(
                event.target.value,
                event.target.selectionStart ?? event.target.value.length,
              )
            }
            onKeyDown={(event) => {
              if (event.key === "Escape" && mentionQuery !== null) {
                event.preventDefault();
                setMentionQuery(null);
              }
            }}
            className={cn(
              "w-full resize-none border-0 bg-transparent leading-[1.18] text-(--story-ink) caret-(--story-ink) outline-none [field-sizing:content] [text-shadow:var(--story-shadow)] placeholder:text-(--story-ink-soft)",
              fontClasses[reshare ? "clean" : font],
              storyTextSize(body || "Type something…", Boolean(reshare)),
              align === "center" || reshare ? "text-center" : "text-left",
            )}
          />
          {music ? (
            <button
              type="button"
              onClick={() => setPickingMusic(true)}
              className="max-w-full animate-pop"
              aria-label="Change music"
            >
              <MusicSticker
                title={music.track.title}
                artist={music.track.artist}
                artworkUrl={music.track.artworkUrl}
              />
            </button>
          ) : null}
        </div>

        {mentionQuery !== null && candidates.length > 0 ? (
          <ul className="mx-3 mb-2 flex animate-rise gap-2 overflow-x-auto rounded-2xl bg-(--story-chip) p-2 backdrop-blur-md [scrollbar-width:none]">
            {candidates.map((person) => (
              <li key={person.id}>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => insertMention(person)}
                  className="flex items-center gap-2 rounded-xl bg-white/95 py-1.5 pr-3 pl-1.5 text-left text-[#0a0a0b] shadow-sm ring-1 ring-black/5 transition-colors hover:bg-white"
                >
                  <Avatar
                    initials={person.initials}
                    tone={person.tone}
                    image={person.image}
                    size="sm"
                  />
                  <span className="flex flex-col leading-tight">
                    <span className="text-sm font-semibold whitespace-nowrap">
                      {person.name}
                    </span>
                    <span className="text-xs text-[#4b4b55]">
                      @{person.username}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <footer className="flex flex-col gap-3 bg-linear-to-t from-(--story-bottom) to-transparent px-3 pt-6 pb-[max(14px,env(safe-area-inset-bottom))]">
          {reshare ? null : (
            <>
              <div
                role="radiogroup"
                aria-label="Background"
                className="-mx-3 flex justify-center-safe gap-2.5 overflow-x-auto px-4 py-1.5 [scrollbar-width:none]"
              >
                {storyGradients.map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={gradient === option}
                    aria-label={gradientLabels[option]}
                    title={gradientLabels[option]}
                    onClick={() => setGradient(option)}
                    className={cn(
                      "size-7 shrink-0 rounded-full shadow-sm ring-2 transition-[scale,box-shadow] duration-200 ease-spring",
                      gradientClasses[option],
                      option === "paper" &&
                        "outline outline-1 -outline-offset-1 outline-black/10",
                      gradient === option
                        ? "scale-115 ring-(--story-ink)"
                        : "ring-(--story-line) hover:scale-105",
                    )}
                  />
                ))}
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <TogglePill
                  label="Replies"
                  on={allowReplies}
                  onToggle={() => setAllowReplies((value) => !value)}
                />
                <TogglePill
                  label="Resharing"
                  on={allowResharing}
                  onToggle={() => setAllowResharing((value) => !value)}
                />
              </div>
            </>
          )}
          <div className="flex items-center gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <Avatar
                initials={me.initials}
                tone={me.tone}
                image={me.image}
                size="sm"
              />
              <span className="truncate text-sm font-medium">Your story</span>
            </span>
            <span className="ml-auto text-xs text-(--story-ink-soft) tabular-nums">
              {body.length}/{limit}
            </span>
            <button
              type="button"
              onClick={post}
              disabled={!canPost || posting}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-(--story-solid) px-5 text-base font-semibold text-(--story-on-solid) shadow-lg transition-[opacity,scale] duration-200 ease-spring active:scale-95 disabled:opacity-40"
            >
              {posting ? "Sharing…" : "Share"}
            </button>
          </div>
        </footer>

        {pickingMusic ? (
          <MusicPicker
            artists={artists}
            value={music}
            onChange={setMusic}
            onClose={() => setPickingMusic(false)}
          />
        ) : null}
      </StorySurface>
    </div>
  );
}
