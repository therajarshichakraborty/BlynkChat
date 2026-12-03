"use client";

import { useState } from "react";
import { ChevronLeftIcon } from "@/components/icons/chevron-left-icon";
import { ChevronRightIcon } from "@/components/icons/chevron-right-icon";
import { EyeIcon } from "@/components/icons/eye-icon";
import { HeartIcon } from "@/components/icons/heart-icon";
import { MusicIcon } from "@/components/icons/music-icon";
import { cn } from "@/lib/utils/cn";

const slides = [
  {
    author: "Labanya",
    initials: "LB",
    time: "12m",
    text: "আজ বিকেলে গঙ্গার ঘাটে, চা আর গল্প।",
    song: "Ami Banglay Gaan Gai · Pratul Mukhopadhyay",
    views: 24,
    surface: "from-[#a8322d] via-[#8a2526] to-[#5c171b] text-[#fbf4e6]",
  },
  {
    author: "Amit",
    initials: "AM",
    time: "40m",
    text: "Pather Panchali again tonight. Some films never get old.",
    song: "Pather Panchali theme · Ravi Shankar",
    views: 18,
    surface: "from-[#34467a] via-[#25335c] to-[#161f3a] text-[#eef1fa]",
  },
  {
    author: "Riya",
    initials: "RT",
    time: "2h",
    text: "বৃষ্টি পড়ে টাপুর টুপুর",
    song: "Rabindrasangeet · Monsoon",
    views: 31,
    surface: "from-[#f7ecdc] via-[#f1dcc0] to-[#e7c29b] text-[#221c18]",
  },
];

export function StoryPhone() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [liked, setLiked] = useState<number[]>([]);
  const slide = slides[index] ?? slides[0];
  if (!slide) return null;

  function step(delta: number) {
    setIndex((value) => (value + delta + slides.length) % slides.length);
  }

  const isLiked = liked.includes(index);

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label="Sample stories"
        tabIndex={0}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
        className={cn(
          "relative mx-auto aspect-[9/17] w-[min(15rem,70vw)] overflow-hidden rounded-[34px] border-[6px] border-[#221c18] bg-linear-to-b shadow-lg transition-[background-color] outline-none focus-visible:ring-4 focus-visible:ring-ring sm:w-64",
          slide.surface,
        )}
      >
        <span className="absolute inset-x-3 top-3 z-10 flex gap-1">
          {slides.map((item, position) => (
            <span
              key={item.author}
              className="h-0.5 flex-1 overflow-hidden rounded-full bg-current/30"
            >
              {position < index ? (
                <span className="block h-full bg-current" />
              ) : position === index ? (
                <span
                  key={index}
                  onAnimationEnd={() => step(1)}
                  className="story-demo-progress block h-full bg-current"
                  style={{ animationPlayState: paused ? "paused" : "running" }}
                />
              ) : null}
            </span>
          ))}
        </span>
        <span className="absolute inset-x-3 top-6 z-10 flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-full bg-current/15 text-2xs font-semibold">
            {slide.initials}
          </span>
          <span className="text-xs font-medium">{slide.author}</span>
          <span className="text-2xs opacity-60">{slide.time}</span>
        </span>
        <span
          key={slide.author}
          className="absolute inset-x-6 top-1/2 -translate-y-1/2 animate-rise text-center font-[Georgia,'Noto_Serif_Bengali',serif] text-2xl leading-snug text-balance"
        >
          {slide.text}
        </span>
        <span className="absolute inset-x-4 bottom-14 z-10 flex items-center gap-2 rounded-full bg-black/20 px-3 py-1.5 text-white backdrop-blur-sm">
          <MusicIcon size={13} className="shrink-0" />
          <span className="truncate text-2xs">{slide.song}</span>
        </span>
        <span className="absolute inset-x-4 bottom-3 z-10 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-2xs opacity-80">
            <EyeIcon size={13} /> {slide.views + (isLiked ? 1 : 0)} views
          </span>
          <button
            type="button"
            aria-pressed={isLiked}
            aria-label={isLiked ? "Unlike story" : "Like story"}
            onClick={() =>
              setLiked((items) =>
                isLiked
                  ? items.filter((item) => item !== index)
                  : [...items, index],
              )
            }
            className="grid size-8 place-items-center rounded-full transition-transform duration-300 ease-spring active:scale-75"
          >
            <HeartIcon
              size={18}
              className={cn(
                "transition-[scale,color,fill] duration-300 ease-spring",
                isLiked
                  ? "scale-125 fill-[#e0615a] text-[#e0615a]"
                  : "fill-transparent",
              )}
            />
          </button>
        </span>
        <button
          type="button"
          aria-label="Previous story"
          onClick={() => step(-1)}
          className="absolute inset-y-16 left-0 w-1/3"
        />
        <button
          type="button"
          aria-label="Next story"
          onClick={() => step(1)}
          className="absolute inset-y-16 right-0 w-1/3"
        />
      </div>
      <div className="flex items-center gap-2 text-xs text-muted">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous story"
          className="grid size-8 place-items-center rounded-full border border-line bg-card transition-colors hover:bg-raised"
        >
          <ChevronLeftIcon size={15} />
        </button>
        <span className="tabular-nums">
          {index + 1} / {slides.length} · tap or use arrows
        </span>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next story"
          className="grid size-8 place-items-center rounded-full border border-line bg-card transition-colors hover:bg-raised"
        >
          <ChevronRightIcon size={15} />
        </button>
      </div>
    </div>
  );
}
