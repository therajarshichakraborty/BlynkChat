"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useId,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { ApertureIcon } from "@/components/icons/aperture-icon";
import { ArchiveIcon } from "@/components/icons/archive-icon";
import { FilterIcon } from "@/components/icons/filter-icon";
import { MessageCircleIcon } from "@/components/icons/message-circle-icon";
import { MoonIcon } from "@/components/icons/moon-icon";
import { PlusIcon } from "@/components/icons/plus-icon";
import { SearchIcon } from "@/components/icons/search-icon";
import { SettingsIcon } from "@/components/icons/settings-icon";
import { SmileIcon } from "@/components/icons/smile-icon";
import { SquarePenIcon } from "@/components/icons/square-pen-icon";
import { UsersIcon } from "@/components/icons/users-icon";
import { VolumeIcon } from "@/components/icons/volume-icon";
import { chooseTheme } from "@/lib/hooks/use-theme-preference";
import { accents, readAppearance, updateAppearance } from "@/lib/appearance";
import { cn } from "@/lib/utils/cn";
import { ShortcutsSheet } from "./shortcuts-sheet";

type Command = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: ReactNode;
  run: () => void;
};

const tabs: Array<{ key: string; href: Route }> = [
  { key: "1", href: "/chats" },
  { key: "2", href: "/stories" },
  { key: "3", href: "/people" },
  { key: "4", href: "/settings" },
];

function typing(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.tagName === "SELECT")
  );
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [help, setHelp] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();

  function go(href: string) {
    router.push(href as Route);
  }

  const commands: Command[] = [
    {
      id: "chats",
      group: "Go to",
      label: "Chats",
      hint: "Alt 1",
      icon: <MessageCircleIcon size={17} />,
      run: () => go("/chats"),
    },
    {
      id: "unread",
      group: "Go to",
      label: "Unread chats",
      icon: <FilterIcon size={17} />,
      run: () => go("/chats?filter=unread"),
    },
    {
      id: "stories",
      group: "Go to",
      label: "Stories",
      hint: "Alt 2",
      icon: <ApertureIcon size={17} />,
      run: () => go("/stories"),
    },
    {
      id: "people",
      group: "Go to",
      label: "People",
      hint: "Alt 3",
      icon: <UsersIcon size={17} />,
      run: () => go("/people"),
    },
    {
      id: "archive",
      group: "Go to",
      label: "Story archive",
      icon: <ArchiveIcon size={17} />,
      run: () => go("/stories/archive"),
    },
    {
      id: "settings",
      group: "Go to",
      label: "Settings",
      hint: "Alt 4",
      icon: <SettingsIcon size={17} />,
      run: () => go("/settings"),
    },
    {
      id: "new-story",
      group: "Create",
      label: "New story",
      icon: <PlusIcon size={17} />,
      run: () => go("/stories/new"),
    },
    {
      id: "new-group",
      group: "Create",
      label: "New group",
      icon: <SquarePenIcon size={17} />,
      run: () => go("/groups/new"),
    },
    {
      id: "theme",
      group: "Personalise",
      label: "Switch light or dark theme",
      icon: <MoonIcon size={17} />,
      run: () =>
        chooseTheme(
          document.documentElement.dataset.theme === "dark" ? "light" : "dark",
        ),
    },
    {
      id: "accent",
      group: "Personalise",
      label: "Try the next accent colour",
      icon: <SmileIcon size={17} />,
      run: () => {
        const index = accents.indexOf(readAppearance().accent);
        updateAppearance({
          accent: accents[(index + 1) % accents.length] ?? "classic",
        });
      },
    },
    {
      id: "sounds",
      group: "Personalise",
      label: "Turn message sounds on or off",
      icon: <VolumeIcon size={17} />,
      run: () => updateAppearance({ sounds: !readAppearance().sounds }),
    },
    {
      id: "help",
      group: "Help",
      label: "Keyboard shortcuts",
      hint: "?",
      icon: <SettingsIcon size={17} />,
      run: () => setHelp(true),
    },
  ];

  const term = query.trim().toLowerCase();
  const visible: Command[] = term
    ? [
        ...commands.filter((command) =>
          command.label.toLowerCase().includes(term),
        ),
        {
          id: "search",
          group: "Search",
          label: `Search chats for “${query.trim()}”`,
          icon: <SearchIcon size={17} />,
          run: () => go(`/chats?q=${encodeURIComponent(query.trim())}`),
        },
      ]
    : commands;

  function close() {
    setOpen(false);
    setQuery("");
    setActive(0);
  }

  function runCommand(command: Command | undefined) {
    if (!command) return;
    close();
    command.run();
  }

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    const mod = event.metaKey || event.ctrlKey;
    if (mod && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (open) close();
      else setOpen(true);
      return;
    }
    if (open || help || typing(event.target)) return;
    if (event.key === "?") {
      event.preventDefault();
      setHelp(true);
      return;
    }
    if (event.altKey && !mod) {
      const tab = tabs.find((item) => event.code === `Digit${item.key}`);
      if (tab) {
        event.preventDefault();
        router.push(tab.href);
      }
    }
  });

  useEffect(() => {
    function handle(event: KeyboardEvent) {
      onKey(event);
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);

  function handleInputKey(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => (value + 1) % visible.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => (value - 1 + visible.length) % visible.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      runCommand(visible[active]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }

  return (
    <>
      {open ? (
        <div
          className="fixed inset-0 z-[80] flex animate-fade-in items-start justify-center bg-overlay px-4 pt-[12vh] backdrop-blur-[2px]"
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="flex max-h-[70vh] w-full max-w-xl animate-pop flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-lg"
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <SearchIcon size={18} className="shrink-0 text-muted" />
              <input
                autoFocus
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={
                  visible[active]
                    ? `${listId}-${visible[active].id}`
                    : undefined
                }
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                onKeyDown={handleInputKey}
                placeholder="Type a command or search chats…"
                className="h-14 min-w-0 flex-1 bg-transparent text-md outline-none placeholder:text-muted"
              />
              <kbd className="rounded-md border border-line px-1.5 py-0.5 text-2xs text-muted">
                Esc
              </kbd>
            </div>
            <ul id={listId} role="listbox" className="overflow-y-auto p-1.5">
              {visible.map((command, index) => (
                <li
                  key={command.id}
                  id={`${listId}-${command.id}`}
                  role="option"
                  aria-selected={index === active}
                >
                  {index === 0 ||
                  visible[index - 1]?.group !== command.group ? (
                    <span className="block px-2.5 pt-2.5 pb-1 text-2xs font-semibold tracking-wider text-muted uppercase">
                      {command.group}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseMove={() => setActive(index)}
                    onClick={() => runCommand(command)}
                    className={cn(
                      "flex h-10 w-full items-center gap-3 rounded-lg px-2.5 text-left text-base transition-colors",
                      index === active ? "bg-raised text-fg" : "text-fg/90",
                    )}
                  >
                    <span className="text-muted">{command.icon}</span>
                    <span className="min-w-0 flex-1 truncate">
                      {command.label}
                    </span>
                    {command.hint ? (
                      <kbd className="rounded-md border border-line px-1.5 py-0.5 text-2xs text-muted">
                        {command.hint}
                      </kbd>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
      {help ? <ShortcutsSheet onClose={() => setHelp(false)} /> : null}
    </>
  );
}
