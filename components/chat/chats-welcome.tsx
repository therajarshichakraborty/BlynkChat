"use client";

import { useSyncExternalStore } from "react";
import { MessageCircleIcon } from "@/components/icons/message-circle-icon";
import { EmptyState } from "@/components/ui/empty-state";

function greetingFor(hour: number) {
  if (hour >= 5 && hour < 12) return "Shubho sokal";
  if (hour >= 12 && hour < 17) return "Shubho dupur";
  if (hour >= 17 && hour < 21) return "Shubho sondhya";
  return "Shubho ratri";
}

function subscribe(listener: () => void) {
  const timer = setInterval(listener, 60_000);
  return () => clearInterval(timer);
}

export function ChatsWelcome({ firstName }: { firstName: string }) {
  const greeting = useSyncExternalStore(
    subscribe,
    () => greetingFor(new Date().getHours()),
    () => "Nomoskar",
  );
  return (
    <EmptyState
      icon={<MessageCircleIcon size={24} />}
      title={`${greeting}, ${firstName}`}
      description="Pick a chat from the list, or press Ctrl K to jump anywhere."
    />
  );
}
