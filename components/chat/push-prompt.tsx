"use client";

import { useState, useSyncExternalStore } from "react";
import { BellIcon } from "@/components/icons/bell-icon";
import { XIcon } from "@/components/icons/x-icon";
import { usePush } from "@/components/shell/push-provider";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { dismissPrompt, promptDismissed } from "@/lib/push-client";

function subscribeNever() {
  return () => undefined;
}

export function PushPrompt() {
  const { status, enable } = usePush();
  const dismissedEarlier = useSyncExternalStore(
    subscribeNever,
    promptDismissed,
    () => true,
  );
  const [hidden, setHidden] = useState(false);
  if (hidden || dismissedEarlier || status !== "off") return null;

  function dismiss() {
    dismissPrompt();
    setHidden(true);
  }

  return (
    <aside
      aria-label="Turn on notifications"
      className="mx-2 mb-2 flex animate-rise items-center gap-3 rounded-xl border border-line bg-card px-3 py-2.5 shadow-xs"
    >
      <span className="inline-grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-text">
        <BellIcon size={18} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium">Never miss a message</span>
        <span className="truncate text-xs text-muted">
          Turn on notifications for this device.
        </span>
      </span>
      <Button
        size="sm"
        onClick={() => {
          void enable().then((result) => {
            if (result !== "off") dismiss();
          });
        }}
      >
        Turn on
      </Button>
      <IconButton label="Dismiss" size="sm" onClick={dismiss}>
        <XIcon size={15} />
      </IconButton>
    </aside>
  );
}
