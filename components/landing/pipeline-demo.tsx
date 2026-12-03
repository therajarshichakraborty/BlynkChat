"use client";

import { useEffect, useState } from "react";
import { CheckCheckIcon } from "@/components/icons/check-check-icon";
import { SendIcon } from "@/components/icons/send-icon";
import { cn } from "@/lib/utils/cn";

const pipeline = [
  { label: "Your tab", detail: "One socket" },
  { label: "Service", detail: "Checks membership" },
  { label: "Postgres", detail: "Commit, then NOTIFY" },
  { label: "Gateway", detail: "LISTEN and fan out" },
  { label: "Their tabs", detail: "Applied in place" },
];

const stepMs = 380;

export function PipelineDemo() {
  const [active, setActive] = useState(-1);
  const [runs, setRuns] = useState(0);
  const running = active >= 0 && active < pipeline.length;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(
      () => setActive((value) => value + 1),
      stepMs,
    );
    return () => window.clearTimeout(timer);
  }, [active, running]);

  return (
    <div className="mt-10 flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={running}
          onClick={() => {
            setRuns((value) => value + 1);
            setActive(0);
          }}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#f3ede4] px-4 text-sm font-medium text-[#16120f] transition-[scale,opacity] duration-200 ease-spring hover:scale-[1.03] active:scale-95 disabled:opacity-60"
        >
          <SendIcon size={15} />
          {runs === 0 ? "Send a test message" : "Send another"}
        </button>
        <p aria-live="polite" className="text-sm text-[#f3ede4]/65">
          {active === pipeline.length ? (
            <span className="inline-flex items-center gap-1.5 text-[#f3ede4]">
              <CheckCheckIcon size={15} className="text-[#5cb8ff]" />
              Delivered to every open tab
            </span>
          ) : running ? (
            `${pipeline[active]?.label ?? ""}: ${pipeline[active]?.detail ?? ""}`
          ) : (
            "Watch a message travel from your tab to theirs."
          )}
        </p>
      </div>
      <ol
        aria-label="How a message travels"
        className="grid gap-2 sm:grid-cols-5 sm:gap-4"
      >
        {pipeline.map((step, index) => {
          const lit = active >= index;
          const current = active === index;
          return (
            <li
              key={step.label}
              className={cn(
                "relative flex items-center gap-3 rounded-lg border px-4 py-3 transition-[background-color,border-color,translate] duration-300 sm:flex-col sm:items-start sm:gap-1 sm:p-4",
                lit
                  ? "border-[#e0615a]/60 bg-[#e0615a]/10"
                  : "border-[#f3ede4]/12 bg-[#f3ede4]/[0.04]",
                current ? "-translate-y-1" : null,
              )}
            >
              <span className="font-mono text-2xs text-[#f3ede4]/45">
                0{index + 1}
              </span>
              <span className="text-sm font-semibold">{step.label}</span>
              <span className="ml-auto text-right text-xs text-[#f3ede4]/60 sm:ml-0 sm:text-left">
                {step.detail}
              </span>
              {index < pipeline.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -right-4 z-10 hidden h-px w-4 overflow-hidden bg-[#f3ede4]/20 sm:block"
                >
                  <span
                    className={cn(
                      "block h-full bg-[#e0615a] transition-[width] duration-300",
                      active > index ? "w-full" : "w-0",
                    )}
                  />
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
