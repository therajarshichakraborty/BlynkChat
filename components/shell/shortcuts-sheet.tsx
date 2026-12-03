"use client";

import { Dialog, DialogHeader } from "@/components/ui/dialog";

const shortcuts: Array<{ keys: string[]; label: string }> = [
  { keys: ["Ctrl", "K"], label: "Open the command palette" },
  { keys: ["/"], label: "Search chats" },
  { keys: ["Alt", "1"], label: "Chats" },
  { keys: ["Alt", "2"], label: "Stories" },
  { keys: ["Alt", "3"], label: "People" },
  { keys: ["Alt", "4"], label: "Settings" },
  { keys: ["←", "→"], label: "Previous or next story" },
  { keys: ["Space"], label: "Pause or play a story" },
  { keys: ["Enter"], label: "Send a message" },
  { keys: ["Esc"], label: "Close what's open" },
  { keys: ["?"], label: "Show these shortcuts" },
];

export function ShortcutsSheet({ onClose }: { onClose: () => void }) {
  return (
    <Dialog labelledBy="shortcuts-title" onClose={onClose}>
      <DialogHeader
        id="shortcuts-title"
        title="Keyboard shortcuts"
        description="On a Mac, use ⌘ instead of Ctrl and ⌥ instead of Alt."
        onClose={onClose}
      />
      <ul className="flex flex-col divide-y divide-line px-1">
        {shortcuts.map((shortcut) => (
          <li
            key={shortcut.label}
            className="flex items-center justify-between gap-4 py-2.5 text-base"
          >
            <span>{shortcut.label}</span>
            <span className="flex gap-1">
              {shortcut.keys.map((key) => (
                <kbd
                  key={key}
                  className="min-w-7 rounded-md border border-line bg-surface px-1.5 py-0.5 text-center text-xs font-medium text-muted shadow-xs"
                >
                  {key}
                </kbd>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
