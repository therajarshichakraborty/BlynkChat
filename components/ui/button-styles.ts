import { cn } from "@/lib/utils/cn";

export type ButtonVariant =
  | "primary"
  | "dark"
  | "outline"
  | "ghost"
  | "soft"
  | "light"
  | "glass"
  | "danger";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonShape = "pill" | "rounded";

type ButtonStyleOptions = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  block?: boolean;
  className?: string;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-accent-solid text-on-accent shadow-accent inset-shadow-[0_1px_0_rgba(255,255,255,0.18)] hover:bg-accent hover:shadow-md disabled:shadow-none",
  dark: "bg-inverse text-on-inverse shadow-sm inset-shadow-[0_1px_0_rgba(255,255,255,0.12)] hover:bg-inverse/90 hover:shadow-md",
  outline:
    "border border-line bg-card text-fg shadow-xs hover:border-line-strong hover:bg-surface",
  ghost: "text-fg hover:bg-raised",
  soft: "bg-accent-soft text-accent-text hover:bg-accent-line/60",
  light:
    "bg-white text-[#0a0a0b] shadow-[0_1px_2px_rgba(0,0,0,0.2),0_10px_30px_-10px_rgba(0,0,0,0.45)] hover:bg-white/90",
  glass:
    "border border-white/25 bg-white/10 text-white backdrop-blur-md hover:border-white/40 hover:bg-white/20",
  danger: "bg-danger text-white shadow-sm hover:bg-danger/90 hover:shadow-md",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 px-3 text-sm",
  md: "h-10 gap-2 px-4 text-base",
  lg: "h-12 gap-2 px-6 text-md",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  shape = "pill",
  block = false,
  className,
}: ButtonStyleOptions = {}) {
  return cn(
    "inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow,opacity,scale] duration-200 ease-smooth select-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 aria-disabled:opacity-50",
    shape === "pill" ? "rounded-full" : "rounded-lg",
    variantClasses[variant],
    sizeClasses[size],
    block && "w-full",
    className,
  );
}
