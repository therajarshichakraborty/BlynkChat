"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { useUnreadTotal } from "./unread-provider";

type NavLinkProps = {
  href: Route;
  match: string;
  label: string;
  children: ReactNode;
  variant: "rail" | "tab";
  badge?: number;
  liveUnread?: boolean;
  exact?: boolean;
};

export function NavLink({
  href,
  match,
  label,
  children,
  variant,
  badge: staticBadge,
  liveUnread = false,
  exact = false,
}: NavLinkProps) {
  const pathname = usePathname();
  const unread = useUnreadTotal();
  const badge = liveUnread ? unread : staticBadge;
  const active =
    pathname === match || (!exact && pathname.startsWith(`${match}/`));

  if (variant === "tab") {
    return (
      <Link
        href={href}
        prefetch
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-2xs font-medium transition-colors duration-200",
          active ? "text-fg" : "text-muted hover:text-fg",
        )}
      >
        <span
          className={cn(
            "relative inline-grid h-8 w-14 place-items-center rounded-full transition-[background-color,scale] duration-300 ease-spring",
            active ? "bg-accent-soft text-accent-text" : "scale-95",
          )}
        >
          {children}
          {badge ? (
            <span className="absolute -top-1 right-1 inline-grid h-4 min-w-4 animate-pop place-items-center rounded-full bg-accent-solid px-1 text-[10px] font-semibold text-on-accent ring-2 ring-bg">
              {badge}
            </span>
          ) : null}
        </span>
        {label}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      prefetch
      aria-label={label}
      title={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative inline-grid size-11 place-items-center rounded-xl transition-[background-color,color,box-shadow,scale] duration-200 ease-smooth active:scale-95 before:absolute before:top-1/2 before:-left-3.5 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-accent before:transition-[height] before:duration-300 before:ease-spring",
        active
          ? "bg-card text-fg shadow-sm before:h-5"
          : "text-muted before:h-0 hover:bg-raised hover:text-fg hover:before:h-2",
      )}
    >
      {children}
      {badge ? (
        <span className="absolute top-2 right-2 size-2 animate-pop rounded-full bg-accent ring-2 ring-surface">
          <span className="sr-only">{badge} unread</span>
        </span>
      ) : null}
    </Link>
  );
}
