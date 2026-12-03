"use client";

import { EyeIcon } from "@/components/icons/eye-icon";
import { HeartIcon } from "@/components/icons/heart-icon";
import { XIcon } from "@/components/icons/x-icon";
import { StoryViewersList } from "./story-viewers-list";

type StoryViewersSheetProps = {
  storyId: string;
  views: number;
  likes: number;
  onClose: () => void;
};

export function StoryViewersSheet({
  storyId,
  views,
  likes,
  onClose,
}: StoryViewersSheetProps) {
  return (
    <div
      className="absolute inset-0 z-30 flex items-end bg-black/40 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="story-viewers-title"
        className="flex max-h-[70%] w-full animate-sheet flex-col rounded-t-[26px] bg-card text-fg shadow-lg"
      >
        <header className="flex items-center gap-3 border-b border-line px-5 pt-4 pb-3">
          <h2 id="story-viewers-title" className="text-md font-semibold">
            Story activity
          </h2>
          <span className="flex items-center gap-1 text-sm text-muted">
            <EyeIcon size={15} /> {views}
          </span>
          <span className="flex items-center gap-1 text-sm text-muted">
            <HeartIcon size={15} /> {likes}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close story activity"
            className="ml-auto inline-grid size-8 place-items-center rounded-full text-muted hover:bg-raised hover:text-fg"
          >
            <XIcon size={16} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
          <StoryViewersList storyId={storyId} />
        </div>
      </section>
    </div>
  );
}
