import Link from "next/link";
import { MusicIcon } from "@/components/icons/music-icon";
import { PlusIcon } from "@/components/icons/plus-icon";
import { buttonClasses } from "@/components/ui/button-styles";
import { cn } from "@/lib/utils/cn";
import { fontClasses } from "@/lib/utils/story-style";
import type { StoryFont, StoryGradient } from "@/types/story";
import { StorySurface } from "./story-canvas";

const samples: Array<{
  gradient: StoryGradient;
  font: StoryFont;
  text: string;
  tilt: string;
}> = [
  {
    gradient: "ocean",
    font: "serif",
    text: "মন খারাপের দিনে, এক কাপ চা",
    tilt: "-rotate-[9deg] -translate-x-[62%] translate-y-3",
  },
  {
    gradient: "sunset",
    font: "bold",
    text: "Coffee House er sei adda",
    tilt: "rotate-[9deg] translate-x-[62%] translate-y-3",
  },
  {
    gradient: "paper",
    font: "clean",
    text: "আজ শুধু গান, আর কিছু না",
    tilt: "z-10",
  },
];

export function StoriesWelcome() {
  return (
    <main
      id="main"
      className="relative flex min-w-0 flex-1 flex-col items-center justify-center gap-10 overflow-hidden px-8 py-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_42%,var(--color-glow),transparent_70%)]"
      />
      <div aria-hidden="true" className="relative h-64 w-40">
        {samples.map((sample) => (
          <StorySurface
            key={sample.gradient}
            gradient={sample.gradient}
            className={cn(
              "absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[20px] p-4 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.45)] ring-1 ring-black/5 transition-transform duration-500 ease-spring",
              sample.tilt,
            )}
          >
            <span
              className={cn(
                "text-center text-md leading-snug text-balance text-(--story-ink) [text-shadow:var(--story-shadow)]",
                fontClasses[sample.font],
              )}
            >
              {sample.text}
            </span>
            {sample.gradient === "paper" ? (
              <span className="flex items-center gap-1.5 rounded-xl bg-white px-2 py-1 text-2xs font-semibold text-[#0a0a0b] shadow-md ring-1 ring-black/5">
                <MusicIcon size={11} />
                Chandrabindoo
              </span>
            ) : null}
          </StorySurface>
        ))}
      </div>
      <div className="relative flex max-w-sm flex-col items-center gap-2 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">
          Stories from your people
        </h2>
        <p className="text-base text-pretty text-muted">
          Pick someone from the list to watch their story, or share your own
          words with a song. Everything disappears after 24 hours.
        </p>
      </div>
      <Link
        href="/stories/new"
        className={buttonClasses({ size: "lg", className: "relative" })}
      >
        <PlusIcon size={18} />
        Create a story
      </Link>
    </main>
  );
}
