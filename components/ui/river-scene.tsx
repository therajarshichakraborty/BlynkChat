import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

function Scene() {
  return (
    <svg
      viewBox="0 0 320 190"
      className="h-auto w-full max-w-sm"
      aria-hidden="true"
    >
      <circle cx="232" cy="52" r="30" className="fill-[#d9822b]/12" />
      <path
        d="M240 30a22 22 0 1 0 14 39 18 18 0 1 1-14-39Z"
        className="fill-[#d9822b]"
      />
      {[
        [70, 40],
        [96, 26],
        [128, 46],
        [286, 92],
        [40, 78],
      ].map(([x, y]) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r="1.6"
          className="fill-[#a8322d]/45"
        />
      ))}
      <path
        d="M20 112h280"
        className="stroke-[#a8322d]/35"
        strokeWidth="1.5"
        strokeDasharray="6 6"
        strokeLinecap="round"
      />
      <g className="river-drift">
        {[128, 144, 160, 174].map((y, index) => (
          <path
            key={y}
            d={`M${-30 + index * 12} ${y}q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0`}
            fill="none"
            className="stroke-[#34467a]/30 dark:stroke-[#8ea2e0]/30"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        ))}
      </g>
      <g className="boat-bob">
        <path
          d="M118 120h78l-12 14h-54z"
          className="fill-[#221c18] dark:fill-[#ece6dc]"
        />
        <path
          d="M156 120V70"
          className="stroke-[#221c18] dark:stroke-[#ece6dc]"
          strokeWidth="2"
        />
        <path d="M158 72c18 10 26 26 26 44h-26z" className="fill-[#a8322d]" />
        <path
          d="M154 78c-12 8-18 22-18 38h18z"
          className="fill-[#f2e6cf] dark:fill-[#3a312a]"
        />
      </g>
    </svg>
  );
}

type RiverSceneProps = {
  numeral: string;
  bangla: string;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
};

export function RiverScene({
  numeral,
  bangla,
  title,
  description,
  children,
  className,
}: RiverSceneProps) {
  return (
    <div
      className={cn(
        "relative isolate flex flex-1 flex-col items-center justify-center gap-6 overflow-hidden px-6 py-12 text-center",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_35%,rgb(217_130_43/0.1),transparent_70%)]"
      />
      <Scene />
      <p
        aria-hidden="true"
        className="-mt-2 font-[Georgia,'Noto_Serif_Bengali',serif] text-6xl font-medium tracking-wide text-[#a8322d] md:text-7xl dark:text-[#e0615a]"
      >
        {numeral}
      </p>
      <div className="flex max-w-md flex-col gap-2">
        <p className="font-[Georgia,'Noto_Serif_Bengali',serif] text-lg text-muted">
          {bangla}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
          {title}
        </h1>
        <p className="text-base text-pretty text-muted">{description}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {children}
      </div>
    </div>
  );
}
