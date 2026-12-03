import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils/cn";
import { gradientClasses } from "@/lib/utils/story-style";
import type {
  StoryAlign,
  StoryCard,
  StoryFont,
  StoryGradient,
  StoryMusic,
} from "@/types/story";
import { MusicSticker } from "./music-sticker";
import { StoryText } from "./story-text";

type StoryCanvasProps = {
  body: string;
  gradient: StoryGradient;
  font: StoryFont;
  align: StoryAlign;
  music?: Pick<StoryMusic, "title" | "artist" | "artworkUrl"> | null;
  mentions?: string[];
  reshared?: StoryCard | null;
  resharedUnavailable?: boolean;
  playing?: boolean;
  className?: string;
  children?: ReactNode;
};

export function ResharedCard({ card }: { card: StoryCard }) {
  return (
    <figure
      className={cn(
        "flex w-[78%] max-w-sm rotate-[-2deg] flex-col gap-3 rounded-[22px] p-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)] ring-4 ring-white/85",
        gradientClasses[card.gradient],
      )}
    >
      <figcaption className="flex items-center gap-2 text-white">
        <Avatar
          initials={card.author.initials}
          tone={card.author.tone}
          image={card.author.image}
          size="sm"
        />
        <span className="truncate text-sm font-semibold">
          {card.author.username}
        </span>
      </figcaption>
      <StoryText
        text={card.body}
        font={card.font}
        align={card.align}
        compact
        className="line-clamp-6"
      />
    </figure>
  );
}

export function StoryCanvas({
  body,
  gradient,
  font,
  align,
  music,
  mentions,
  reshared,
  resharedUnavailable = false,
  playing = false,
  className,
  children,
}: StoryCanvasProps) {
  return (
    <div
      className={cn(
        "relative isolate flex flex-col items-center justify-center gap-6 overflow-hidden px-7 transition-[background] duration-500",
        gradientClasses[gradient],
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_20%_10%,rgba(255,255,255,0.28),transparent_60%),radial-gradient(ellipse_70%_50%_at_90%_100%,rgba(0,0,0,0.28),transparent_60%)]"
      />
      {reshared ? <ResharedCard card={reshared} /> : null}
      {resharedUnavailable ? (
        <p className="rounded-2xl bg-black/25 px-4 py-3 text-sm text-white/85 backdrop-blur-md">
          This story is no longer available.
        </p>
      ) : null}
      {body ? (
        <StoryText
          text={body}
          font={font}
          align={align}
          mentions={mentions}
          compact={Boolean(reshared)}
        />
      ) : null}
      {music ? (
        <MusicSticker
          title={music.title}
          artist={music.artist}
          artworkUrl={music.artworkUrl}
          playing={playing}
        />
      ) : null}
      {children}
    </div>
  );
}
