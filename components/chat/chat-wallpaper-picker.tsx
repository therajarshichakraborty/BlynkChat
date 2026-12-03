"use client";

import { WallpaperTiles } from "@/components/settings/wallpaper-tiles";
import { setChatWallpaper, useChatWallpaper } from "@/lib/appearance";

export function ChatWallpaperPicker({
  conversationId,
}: {
  conversationId: string;
}) {
  const { wallpaper, custom } = useChatWallpaper(conversationId);
  return (
    <section
      aria-labelledby="chat-wallpaper-title"
      className="flex flex-col gap-3 border-t border-line px-5 py-5"
    >
      <div className="flex items-center gap-2">
        <h2 id="chat-wallpaper-title" className="text-md font-semibold">
          Wallpaper
        </h2>
        {custom ? (
          <button
            type="button"
            onClick={() => setChatWallpaper(conversationId, null)}
            className="ml-auto text-sm font-medium text-accent-text hover:underline"
          >
            Use default
          </button>
        ) : null}
      </div>
      <WallpaperTiles
        label="Wallpaper for this chat"
        value={wallpaper}
        onChange={(next) => setChatWallpaper(conversationId, next)}
      />
    </section>
  );
}
