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
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Switch } from "@/components/ui/switch";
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
  storyAligns,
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

function SettingsGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-2xs font-semibold tracking-wider text-muted uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

function SettingRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-card px-3.5 py-3 shadow-xs">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium">{title}</span>
        <span className="text-xs text-muted">{description}</span>
      </span>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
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
    if (window.matchMedia("(min-width: 48rem)").matches)
      router.push("/stories");
    else if (window.history.length > 1) router.back();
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
    <section
      className="flex min-w-0 flex-1 animate-fade-in overflow-hidden bg-[#0b0b0d] max-md:fixed max-md:inset-0 max-md:z-50 md:relative md:bg-transparent"
      aria-labelledby="story-composer-title"
    >
      <h1 id="story-composer-title" className="sr-only">
        {reshare ? "Add to your story" : "Create a story"}
      </h1>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 hidden scale-110 opacity-[0.14] blur-[110px] transition-[background] duration-700 md:block",
          gradientClasses[gradient],
        )}
      />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="hidden items-center gap-3 border-b border-line/70 px-6 py-3 md:flex">
          <Avatar
            initials={me.initials}
            tone={me.tone}
            image={me.image}
            size="md"
            className="block leading-none"
          />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-md font-semibold">
              {reshare ? "Add to your story" : "New story"}
            </span>
            <span className="truncate text-xs text-muted">
              Visible to your chats for 24 hours
            </span>
          </span>
          <IconButton label="Discard" onClick={close} className="ml-auto">
            <XIcon size={20} />
          </IconButton>
        </header>
        <div className="flex min-h-0 flex-1 items-center justify-center md:px-6 md:py-5">
          <StorySurface
            gradient={gradient}
            stitched
            className="relative flex h-full w-full flex-col text-(--story-ink) md:h-full md:max-h-[880px] md:w-auto md:max-w-full md:aspect-[9/16] md:rounded-[24px] md:shadow-[0_30px_80px_-32px_rgba(34,28,24,0.55)] md:ring-1 md:ring-black/5"
          >
            <header className="flex items-center gap-2 px-3 pt-[max(12px,env(safe-area-inset-top))] md:pt-3.5 xl:hidden">
              <span className="md:hidden">
                <ToolButton label="Discard" onClick={close}>
                  <XIcon size={20} />
                </ToolButton>
              </span>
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

            <footer className="flex flex-col gap-3 bg-linear-to-t from-(--story-bottom) to-transparent px-3 pt-6 pb-[max(14px,env(safe-area-inset-bottom))] md:pb-3.5 xl:hidden">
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
                  <span className="truncate text-sm font-medium">
                    Your story
                  </span>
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
          </StorySurface>
        </div>
      </div>

      <aside
        aria-label="Story settings"
        className="hidden w-[22rem] shrink-0 flex-col border-l border-line bg-surface/60 xl:flex"
      >
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 py-5">
          {reshare ? (
            <p className="rounded-2xl border border-line bg-card p-4 text-sm text-pretty text-muted shadow-xs">
              You&apos;re adding @{reshare.author.username}&apos;s story to
              yours. Write a caption on the card if you like.
            </p>
          ) : (
            <>
              <SettingsGroup title="Background">
                <div
                  role="radiogroup"
                  aria-label="Background"
                  className="grid grid-cols-3 gap-2"
                >
                  {storyGradients.map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={gradient === option}
                      onClick={() => setGradient(option)}
                      className="group flex flex-col gap-1.5 text-left"
                    >
                      <span
                        className={cn(
                          "h-14 w-full rounded-xl ring-1 ring-black/5 transition-[box-shadow,scale] duration-200 ease-spring group-active:scale-95",
                          gradientClasses[option],
                          gradient === option
                            ? "shadow-sm ring-2 ring-fg ring-offset-2 ring-offset-bg"
                            : "group-hover:shadow-sm",
                        )}
                      />
                      <span
                        className={cn(
                          "text-xs",
                          gradient === option
                            ? "font-semibold text-fg"
                            : "text-muted",
                        )}
                      >
                        {gradientLabels[option]}
                      </span>
                    </button>
                  ))}
                </div>
              </SettingsGroup>

              <SettingsGroup title="Text">
                <div
                  role="radiogroup"
                  aria-label="Font"
                  className="grid grid-cols-4 gap-1.5"
                >
                  {storyFonts.map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={font === option}
                      onClick={() => setFont(option)}
                      className={cn(
                        "flex flex-col items-center gap-0.5 rounded-xl border py-2 transition-colors",
                        font === option
                          ? "border-fg bg-card text-fg shadow-xs"
                          : "border-line text-muted hover:border-line-strong hover:text-fg",
                      )}
                    >
                      <span className={cn("text-lg", fontClasses[option])}>
                        Aa
                      </span>
                      <span className="text-2xs">{fontLabels[option]}</span>
                    </button>
                  ))}
                </div>
                <div
                  role="radiogroup"
                  aria-label="Alignment"
                  className="grid grid-cols-2 gap-1.5"
                >
                  {storyAligns.map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={align === option}
                      onClick={() => setAlign(option)}
                      className={cn(
                        "flex h-10 items-center justify-center gap-2 rounded-xl border text-sm transition-colors",
                        align === option
                          ? "border-fg bg-card font-medium text-fg shadow-xs"
                          : "border-line text-muted hover:border-line-strong hover:text-fg",
                      )}
                    >
                      {option === "center" ? (
                        <AlignCenterIcon size={16} />
                      ) : (
                        <AlignLeftIcon size={16} />
                      )}
                      {option === "center" ? "Centre" : "Left"}
                    </button>
                  ))}
                </div>
              </SettingsGroup>

              <SettingsGroup title="Music">
                {music ? (
                  <div className="flex flex-col gap-2 rounded-2xl border border-line bg-card p-2.5 shadow-xs">
                    <MusicSticker
                      title={music.track.title}
                      artist={music.track.artist}
                      artworkUrl={music.track.artworkUrl}
                    />
                    <div className="flex gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setPickingMusic(true)}
                      >
                        Change
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex-1"
                        onClick={() => setMusic(null)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    block
                    onClick={() => setPickingMusic(true)}
                  >
                    <MusicIcon size={17} />
                    Add a song
                  </Button>
                )}
              </SettingsGroup>
            </>
          )}

          <SettingsGroup title="Mentions">
            <Button variant="outline" block onClick={startMention}>
              <AtSignIcon size={17} />
              Mention someone
            </Button>
          </SettingsGroup>

          {reshare ? null : (
            <SettingsGroup title="Sharing">
              <SettingRow
                title="Replies"
                description="People can reply in a chat"
                checked={allowReplies}
                onChange={setAllowReplies}
              />
              <SettingRow
                title="Resharing"
                description="People can add it to their story"
                checked={allowResharing}
                onChange={setAllowResharing}
              />
            </SettingsGroup>
          )}
        </div>
        <footer className="flex flex-col gap-3 border-t border-line px-5 py-4">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Disappears after 24 hours</span>
            <span className="tabular-nums">
              {body.length}/{limit}
            </span>
          </div>
          <Button
            size="lg"
            variant="dark"
            block
            onClick={post}
            disabled={!canPost || posting}
          >
            {posting ? "Sharing…" : "Share story"}
          </Button>
        </footer>
      </aside>

      {pickingMusic ? (
        <MusicPicker
          artists={artists}
          value={music}
          onChange={setMusic}
          onClose={() => setPickingMusic(false)}
        />
      ) : null}
    </section>
  );
}
