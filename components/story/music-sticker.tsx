import Image from "next/image";
import { MusicIcon } from "@/components/icons/music-icon";
import { cn } from "@/lib/utils/cn";

type MusicStickerProps = {
  title: string;
  artist: string;
  artworkUrl: string;
  playing?: boolean;
  className?: string;
};

export function MusicSticker({
  title,
  artist,
  artworkUrl,
  playing = false,
  className,
}: MusicStickerProps) {
  return (
    <div
      className={cn(
        "flex max-w-[86%] items-center gap-2.5 rounded-2xl bg-[#fbf6ec] py-1.5 pr-3.5 pl-1.5 text-[#221c18] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.4)] ring-1 ring-[#221c18]/8",
        className,
      )}
    >
      {artworkUrl ? (
        <Image
          src={artworkUrl}
          alt=""
          width={40}
          height={40}
          unoptimized
          className={cn(
            "size-10 shrink-0 rounded-xl object-cover",
            playing && "animate-[spin_9s_linear_infinite] rounded-full",
          )}
        />
      ) : (
        <span className="inline-grid size-10 shrink-0 place-items-center rounded-xl bg-[#221c18] text-[#fbf4e6]">
          <MusicIcon size={18} />
        </span>
      )}
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm leading-tight font-semibold">
          {title}
        </span>
        <span className="truncate text-xs leading-tight text-[#221c18]/60">
          {artist}
        </span>
      </span>
      {playing ? (
        <span
          className="ml-1 flex h-4 shrink-0 items-end gap-0.5"
          aria-hidden="true"
        >
          {[0, 1, 2, 3].map((bar) => (
            <span
              key={bar}
              className="w-0.75 animate-[equalize_900ms_ease-in-out_infinite] rounded-full bg-[#a8322d]"
              style={{ animationDelay: `${bar * 140}ms` }}
            />
          ))}
        </span>
      ) : null}
    </div>
  );
}
