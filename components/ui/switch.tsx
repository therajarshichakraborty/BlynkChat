import { cn } from "@/lib/utils/cn";

type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
};

export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-10.5 shrink-0 items-center rounded-full p-0.5 transition-[background-color,opacity] duration-200 ease-smooth disabled:opacity-50",
        checked ? "bg-accent-solid" : "bg-line-strong",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-5 rounded-full bg-card shadow-sm transition-transform duration-300 ease-spring",
          checked ? "translate-x-4.5" : "translate-x-0",
        )}
      />
    </button>
  );
}
