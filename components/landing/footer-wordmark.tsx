import { cn } from "@/lib/utils/cn";

const word = "BLYNKCHAT";

const layer =
  "absolute inset-x-0 top-0 text-center whitespace-nowrap transition-opacity duration-700 ease-smooth";

const gradient =
  "bg-[linear-gradient(100deg,#8ccaff_0%,#5b95ff_22%,#8d96ff_40%,#5fc9d3_62%,#98d9a8_82%,#8ccaff_100%)] bg-size-[220%_100%] bg-clip-text text-transparent group-hover/wordmark:animate-pan";

export function FooterWordmark() {
  return (
    <div className="@container mx-auto w-full max-w-page px-4 md:px-8">
      <div
        aria-hidden="true"
        className="group/wordmark relative h-[0.68em] overflow-y-clip text-[17cqw] leading-[0.8] font-bold tracking-[-0.065em] select-none mask-[linear-gradient(to_bottom,black_40%,transparent_100%)]"
      >
        <p
          className={cn(
            layer,
            "text-line-strong group-hover/wordmark:opacity-0",
          )}
        >
          {word}
        </p>
        <p
          className={cn(
            layer,
            gradient,
            "opacity-0 blur-2xl group-hover/wordmark:opacity-70",
          )}
        >
          {word}
        </p>
        <p
          className={cn(
            layer,
            gradient,
            "opacity-0 group-hover/wordmark:opacity-100",
          )}
        >
          {word}
        </p>
      </div>
    </div>
  );
}
