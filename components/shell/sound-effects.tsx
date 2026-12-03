"use client";

import { useRealtime } from "@/lib/realtime-client";
import { playReceiveSound } from "@/lib/sounds";

export function SoundEffects({ meId }: { meId: string }) {
  useRealtime((event) => {
    if (event.type === "message.created" && event.data.senderId !== meId)
      playReceiveSound();
  });
  return null;
}
