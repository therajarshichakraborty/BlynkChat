import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  trailing?: ReactNode;
  leading?: ReactNode;
  labelAction?: ReactNode;
  tall?: boolean;
};

export function fieldShellClasses(
  invalid: boolean,
  className?: string,
  tall = false,
) {
  return cn(
    "group/field flex w-full items-center border bg-card shadow-xs transition-[border-color,box-shadow] duration-200 ease-smooth hover:border-line-strong focus-within:border-accent-line focus-within:ring-4 focus-within:ring-ring focus-within:hover:border-accent-line",
    tall ? "gap-3 rounded-xl px-4" : "gap-2 rounded-lg px-3.5",
    invalid ? "border-danger/60 focus-within:border-danger" : "border-line",
    className,
  );
}

export function TextField({
  id,
  label,
  error,
  hint,
  trailing,
  leading,
  labelAction,
  tall = false,
  className,
  ...props
}: TextFieldProps) {
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-fg">
          {label}
        </label>
        {labelAction}
      </div>
      <div className={fieldShellClasses(Boolean(error), undefined, tall)}>
        {leading ? (
          <span
            aria-hidden="true"
            className="shrink-0 text-faint transition-colors duration-200 group-focus-within/field:text-fg"
          >
            {leading}
          </span>
        ) : null}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            "min-w-0 flex-1 bg-transparent text-md outline-none disabled:opacity-60",
            tall ? "h-12.5" : "h-11",
          )}
          {...props}
        />
        {trailing}
      </div>
      {message ? (
        <p
          id={messageId}
          className={cn("text-xs", error ? "text-danger-text" : "text-muted")}
          aria-live={error ? "polite" : undefined}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
