"use client";

import { useSyncExternalStore } from "react";
import {
  applyThemePreference,
  readThemePreference,
  type ThemePreference,
} from "@/lib/theme";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => {
    listeners.delete(listener);
    observer.disconnect();
  };
}

export function chooseTheme(preference: ThemePreference) {
  applyThemePreference(preference);
  listeners.forEach((listener) => listener());
}

export function useThemePreference() {
  return useSyncExternalStore<ThemePreference>(
    subscribe,
    readThemePreference,
    () => "system",
  );
}
