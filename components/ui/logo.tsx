import Link from "next/link";
import { siteName } from "@/lib/site";
import { cn } from "@/lib/utils/cn";

type LogoMarkProps = {
  size?: "sm" | "md";
  className?: string;
};

export function LogoMark({ size = "md", className }: LogoMarkProps) {
  const pixels = size === "md" ? 22 : 18;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-grid shrink-0 place-items-center bg-inverse text-on-inverse shadow-sm inset-shadow-[0_1px_0_rgba(255,255,255,0.14)] transition-transform duration-300 ease-spring group-hover/logo:-rotate-6",
        size === "md" ? "size-10 rounded-[12px]" : "size-8 rounded-[10px]",
        className,
      )}
    >
      <svg width={pixels} height={pixels} viewBox="0 0 24 24" fill="none">
        <path
          d="M4.5 11.5c0-4.14 3.36-7 7.5-7s7.5 2.86 7.5 7-3.36 7-7.5 7c-1.03 0-2-.17-2.88-.5L5 19.5l1.15-3.45A6.6 6.6 0 0 1 4.5 11.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="11.5" r="2.1" className="fill-accent" />
      </svg>
    </span>
  );
}

type LogoProps = {
  className?: string;
};

export function Logo({ className }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label={`${siteName} home`}
      className={cn(
        "group/logo inline-flex items-center gap-2.5 rounded-md",
        className,
      )}
    >
      <LogoMark size="sm" />
      <span className="text-lg font-semibold tracking-tight">
        Blynk<span className="text-accent-text">Chat</span>
      </span>
    </Link>
  );
}
