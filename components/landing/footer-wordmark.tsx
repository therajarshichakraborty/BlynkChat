import { cn } from "@/lib/utils/cn";

const word = "BlynkChat";

const layer =
  "pointer-events-none absolute inset-0 whitespace-nowrap transition-opacity duration-700 ease-smooth";

const gradientText =
  "block bg-[linear-gradient(100deg,#f43f5e_0%,#ec4899_24%,#a855f7_48%,#6366f1_70%,#3b82f6_86%,#f43f5e_100%)] bg-size-[220%_100%] bg-clip-text pt-[0.04em] text-transparent group-hover/wordmark:animate-pan";

export function FooterWordmark() {
  return (
    <div className="@container relative z-0 mx-auto mt-10 w-full max-w-page px-4 pb-16 md:mt-16 md:px-8 md:pb-24">
      <div
        aria-hidden="true"
        className="relative text-center text-[20cqw] leading-[1.1] font-bold tracking-[-0.06em] select-none"
      >
        <span className="group/wordmark relative inline-block pt-[0.04em] transition-transform duration-700 ease-smooth hover:-translate-y-[0.03em]">
          <span className="whitespace-nowrap text-line-strong opacity-70 transition-opacity duration-700 ease-smooth group-hover/wordmark:opacity-0">
            {word}
          </span>
          <span
            className={cn(
              layer,
              "opacity-0 blur-lg group-hover/wordmark:opacity-45",
            )}
          >
            <span className={gradientText}>{word}</span>
          </span>
          <span
            className={cn(layer, "opacity-0 group-hover/wordmark:opacity-95")}
          >
            <span className={gradientText}>{word}</span>
          </span>
        </span>
      </div>
    </div>
  );
}
