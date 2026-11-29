"use client";

import { MonitorIcon } from "@/components/icons/monitor-icon";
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
  { value: "light", label: "Light theme", icon: SunIcon },
  { value: "dark", label: "Dark theme", icon: MoonIcon },
  { value: "system", label: "System theme", icon: MonitorIcon },
];

type ThemeSwitchProps = {
  className?: string;
};

export function ThemeSwitch({ className }: ThemeSwitchProps) {
  const current = useThemePreference();
  const index = options.findIndex((option) => option.value === current);

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={cn(
        "relative inline-grid grid-cols-3 rounded-full border border-line bg-surface p-1",
        className,
      )}
    >
      <span
        aria-hidden="true"
        style={{ transform: `translateX(${Math.max(index, 0) * 100}%)` }}
        className="absolute top-1 left-1 size-8 rounded-full bg-card shadow-sm ring-1 ring-line transition-transform duration-300 ease-spring"
      />
      {options.map(({ value, label, icon: OptionIcon }) => {
        const checked = current === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={label}
            title={label}
            onClick={() => chooseTheme(value)}
            className={cn(
              "relative inline-grid size-8 place-items-center rounded-full transition-colors duration-200",
              checked ? "text-fg" : "text-faint hover:text-fg",
            )}
          >
            <OptionIcon size={15} />
          </button>
        );
      })}
    </div>
  );
}
