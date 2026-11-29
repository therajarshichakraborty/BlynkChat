const gradient =
  "bg-[linear-gradient(100deg,#8ccaff_0%,#5b95ff_22%,#8d96ff_40%,#5fc9d3_62%,#98d9a8_82%,#8ccaff_100%)] bg-size-[220%_100%] bg-clip-text text-transparent animate-pan";

const word =
  "text-center text-[17.5vw] leading-[0.82] font-bold tracking-[-0.06em] xl:text-[214px]";

export function FooterWordmark() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto h-[19vw] max-h-64 max-w-page overflow-hidden pt-[3vw] select-none [mask-composite:intersect] mask-[linear-gradient(to_bottom,black_45%,transparent_100%),linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] xl:pt-9"
    >
      <p
        className={`absolute inset-x-0 top-[3vw] opacity-60 blur-2xl xl:top-9 ${word} ${gradient}`}
      >
        BLYNKCHAT
      </p>
      <p className={`relative blur-[1.5px] ${word} ${gradient}`}>BLYNKCHAT</p>
    </div>
  );
}
