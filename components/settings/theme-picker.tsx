"use client";

import { DevicesIcon } from "@/components/icons/devices-icon";
import { MoonIcon } from "@/components/icons/moon-icon";
import { SunIcon } from "@/components/icons/sun-icon";
import {
  chooseTheme,
  useThemePreference,
} from "@/lib/hooks/use-theme-preference";
import type { ThemePreference } from "@/lib/theme";
import { cn } from "@/lib/utils/cn";

const options: {
  value: ThemePreference;
  label: string;
  icon: typeof SunIcon;
}[] = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: DevicesIcon },
];

export function ThemePicker() {
  const current = useThemePreference();

  return (
    <fieldset className="py-4">
      <legend className="sr-only">Theme</legend>
      <div className="grid grid-cols-3 gap-3">
        {options.map(({ value, label, icon: OptionIcon }) => {
          const checked = current === value;
          return (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer flex-col items-center gap-2 rounded-lg border px-3 py-4 text-md font-medium transition-colors duration-150 has-focus-visible:ring-4 has-focus-visible:ring-ring",
                checked
                  ? "border-accent bg-accent-soft text-accent-text"
                  : "border-line text-muted hover:bg-surface hover:text-fg",
              )}
            >
              <input
                type="radio"
                name="theme"
                value={value}
                checked={checked}
                onChange={() => chooseTheme(value)}
                className="sr-only"
              />
              <OptionIcon size={22} />
              {label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
