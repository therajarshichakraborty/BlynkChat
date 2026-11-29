import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeftIcon } from "@/components/icons/chevron-left-icon";
import { ThemeSwitch } from "@/components/ui/theme-switch";
import { cn } from "@/lib/utils/cn";
import { AuthPanel, type AuthPanelVariant } from "./auth-panel";

type AuthCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
  panel: AuthPanelVariant;
  panelSide?: "start" | "end";
};

export function AuthCard({
  eyebrow,
  title,
  description,
  children,
  footer,
  panel,
  panelSide = "start",
}: AuthCardProps) {
  return (
    <div className="grid min-h-dvh gap-3 p-3 lg:grid-cols-2 lg:p-4">
      <AuthPanel
        variant={panel}
        className={cn(
          "max-lg:hidden lg:sticky lg:top-4 lg:h-[calc(100dvh-32px)]",
          panelSide === "end" && "lg:order-2",
        )}
      />
      <div className="flex min-h-[calc(100dvh-24px)] flex-col px-3 py-4 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="group/back inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors duration-200 hover:text-fg"
          >
            <ChevronLeftIcon
              size={16}
              className="transition-transform duration-300 ease-smooth group-hover/back:-translate-x-0.5"
            />
            Back to home
          </Link>
          <ThemeSwitch />
        </div>
        <main
          id="main"
          className="mx-auto flex w-full max-w-100 flex-1 flex-col justify-center py-12"
        >
          <section aria-labelledby="auth-title">
            <span className="inline-flex animate-rise items-center gap-2 rounded-full border border-line bg-card px-3 py-1 text-xs font-medium text-muted shadow-xs">
              <span className="size-1.5 rounded-full bg-success" />
              {eyebrow}
            </span>
            <h1
              id="auth-title"
              className="mt-5 animate-rise text-4xl font-semibold tracking-[-1.2px] [animation-delay:60ms]"
            >
              {title}
            </h1>
            <p className="mt-3 animate-rise text-md text-muted [animation-delay:120ms]">
              {description}
            </p>
            <div className="mt-9 animate-rise [animation-delay:180ms]">
              {children}
            </div>
            <p className="mt-8 animate-rise text-center text-sm text-muted [animation-delay:240ms]">
              {footer}
            </p>
          </section>
        </main>
        <p className="text-center text-xs text-faint">
          By continuing you agree to use BlynkChat kindly and lawfully.
        </p>
      </div>
    </div>
  );
}
