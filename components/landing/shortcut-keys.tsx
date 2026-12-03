"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";

const shortcuts = [
  { keys: ["Ctrl", "K"], label: "Jump anywhere" },
  { keys: ["/"], label: "Search chats" },
  { keys: ["Alt", "1"], label: "Switch tabs" },
  { keys: ["?"], label: "All shortcuts" },
];

function keyName(event: KeyboardEvent) {
  if (event.key === "Control" || event.key === "Meta") return "Ctrl";
  if (event.key === "Alt") return "Alt";
  return event.key.length === 1 ? event.key.toUpperCase() : event.key;
}

export function ShortcutKeys() {
  const [pressed, setPressed] = useState<string[]>([]);

  useEffect(() => {
    function down(event: KeyboardEvent) {
      const name = keyName(event);
      setPressed((keys) => (keys.includes(name) ? keys : [...keys, name]));
    }
    function up(event: KeyboardEvent) {
      const name = keyName(event);
      setPressed((keys) => keys.filter((key) => key !== name));
    }
    function clear() {
      setPressed([]);
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);

  return (
    <div
      data-spotlight=""
      className="reveal flex flex-col gap-5 rounded-xl border border-line bg-card p-5 shadow-xs sm:p-6"
    >
      <div>
        <h3 className="text-base font-semibold">Fast under your fingers</h3>
        <p className="mt-1 text-sm text-muted max-md:hidden">
          Go on, press one.
        </p>
      </div>
      <ul className="flex flex-col gap-3">
        {shortcuts.map((shortcut) => (
          <li
            key={shortcut.label}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span className="text-muted">{shortcut.label}</span>
            <span className="flex gap-1">
              {shortcut.keys.map((key) => (
                <kbd
                  key={key}
                  className={cn(
                    "min-w-8 rounded-md border border-b-[3px] border-line-strong bg-surface px-1.5 py-1 text-center font-sans text-xs font-medium transition-[translate,background-color,color,border-width] duration-100",
                    pressed.includes(key.toUpperCase()) || pressed.includes(key)
                      ? "translate-y-0.5 border-b bg-accent-solid text-on-accent"
                      : null,
                  )}
                >
                  {key}
                </kbd>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
