import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Eyebrow } from "./eyebrow";

type SectionHeadingProps = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  description: string;
  align?: "start" | "center";
  tone?: "default" | "dark";
  className?: string;
};

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "start",
  tone = "default",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "reveal flex flex-col",
        align === "center" ? "items-center text-center" : "items-start",
        className,
      )}
    >
      <Eyebrow
        className={
          tone === "dark"
            ? "text-[#f3ede4]/60 [&_span]:bg-[#e0615a]"
            : undefined
        }
      >
        {eyebrow}
      </Eyebrow>
      <h2
        id={id}
        className="mt-5 text-3xl font-semibold text-balance md:text-4xl"
      >
        {title}
      </h2>
      <p
        className={cn(
          "mt-4 max-w-xl text-md text-pretty",
          tone === "dark" ? "text-[#f3ede4]/65" : "text-muted",
        )}
      >
        {description}
      </p>
    </div>
  );
}
