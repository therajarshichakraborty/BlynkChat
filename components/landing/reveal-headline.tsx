import { cn } from "@/lib/utils/cn";

type RevealLine = {
  text: string;
  className?: string;
};

type RevealHeadlineProps = {
  id: string;
  lines: RevealLine[];
  className?: string;
  delay?: number;
  step?: number;
};

export function RevealHeadline({
  id,
  lines,
  className,
  delay = 120,
  step = 90,
}: RevealHeadlineProps) {
  let index = 0;
  return (
    <h1 id={id} className={className}>
      {lines.map((line) => (
        <span key={line.text} className="block">
          {line.text.split(" ").map((word, position, words) => {
            const order = index++;
            return (
              <span key={`${word}-${position}`}>
                <span
                  className={cn("reveal-word", line.className)}
                  style={{ animationDelay: `${delay + order * step}ms` }}
                >
                  {word}
                </span>
                {position < words.length - 1 ? " " : null}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
