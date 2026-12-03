import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils/cn";
import { glowClass, gradientClasses, inkClass } from "@/lib/utils/story-style";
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
  stitched?: boolean;
  className?: string;
  children?: ReactNode;
};

export function StorySurface({
  gradient,
  stitched = false,
  className,
  children,
}: {
  gradient: StoryGradient;
  stitched?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "isolate overflow-hidden transition-[background] duration-500 [container-type:inline-size]",
        gradientClasses[gradient],
        inkClass(gradient),
        className,
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 -z-10",
          glowClass(gradient),
        )}
      />
      {stitched ? (
        <div
          aria-hidden="true"
          className="story-stitch pointer-events-none absolute inset-2.5 -z-10 rounded-[18px] md:inset-3"
        />
      ) : null}
      {children}
    </div>
  );
}

export function ResharedCard({ card }: { card: StoryCard }) {
  return (
    <figure
      className={cn(
        "relative flex w-[78%] max-w-sm rotate-[-2deg] flex-col gap-3 rounded-[20px] p-4 shadow-[0_24px_60px_-22px_rgba(0,0,0,0.45)] ring-1 ring-black/5",
        gradientClasses[card.gradient],
        inkClass(card.gradient),
      )}
    >
      <figcaption className="flex items-center gap-2 text-(--story-ink)">
        <Avatar
          initials={card.author.initials}
          tone={card.author.tone}
          image={card.author.image}
          size="sm"
        />
        <span className="truncate text-sm font-semibold">
          @{card.author.username}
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
  stitched = false,
  className,
  children,
}: StoryCanvasProps) {
  return (
    <StorySurface gradient={gradient} stitched={stitched} className={className}>
      <div className="flex h-full w-full flex-col items-center justify-center gap-7 px-[8cqw]">
        {reshared ? <ResharedCard card={reshared} /> : null}
        {resharedUnavailable ? (
          <p className="rounded-2xl bg-(--story-chip) px-4 py-3 text-sm text-(--story-ink-soft) backdrop-blur-md">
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
    </StorySurface>
  );
}
