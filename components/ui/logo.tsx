import Link from "next/link";
import { siteName } from "@/lib/site";
import { cn } from "@/lib/utils/cn";
import { logoColours, logoGlyph } from "./logo-glyph";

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
        "relative inline-grid shrink-0 place-items-center bg-[#a8322d] shadow-sm inset-shadow-[0_1px_0_rgba(255,255,255,0.18)] transition-transform duration-300 ease-spring group-hover/logo:-rotate-6",
        size === "md" ? "size-10 rounded-[12px]" : "size-8 rounded-[10px]",
        className,
      )}
    >
      <svg width={pixels} height={pixels} viewBox="0 0 24 24" fill="none">
        {logoGlyph(logoColours.mark)}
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
