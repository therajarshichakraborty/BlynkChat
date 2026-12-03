import Link from "next/link";
import { siteName } from "@/lib/site";
import { cn } from "@/lib/utils/cn";
import { logoGlyph } from "./logo-glyph";

type LogoMarkProps = {
  size?: "sm" | "md" | "lg";
  tone?: "brand" | "light";
  className?: string;
};

const markSizes = { sm: "size-8", md: "size-10", lg: "size-16" };

export function LogoMark({
  size = "md",
  tone = "brand",
  className,
}: LogoMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-grid shrink-0 place-items-center transition-transform duration-500 ease-spring group-hover/logo:-rotate-8 group-hover/logo:scale-105",
        tone === "light"
          ? "text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)]"
          : "text-[#a8322d] dark:text-[#e0615a]",
        markSizes[size],
        className,
      )}
    >
      <svg viewBox="2.6 2.6 19 19" fill="none" className="size-full">
        {logoGlyph("currentColor")}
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
        Blynk<span className="text-muted">Chat</span>
      </span>
    </Link>
  );
}
