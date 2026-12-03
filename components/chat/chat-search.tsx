"use client";

import { useEffect, useRef } from "react";
import { SearchInput } from "@/components/ui/search-input";

type ChatSearchProps = {
  value: string;
  onChange: (value: string) => void;
};

export function ChatSearch({ value, onChange }: ChatSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA");
      if (event.key === "/" && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <SearchInput
      ref={inputRef}
      label="Search chats"
      shortcut="/"
      placeholder="Search chats and people"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
