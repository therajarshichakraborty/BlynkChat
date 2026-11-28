"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const immersive = [/^\/chats\/[^/]+$/, /^\/groups\/new$/];

export function TabBarFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (immersive.some((pattern) => pattern.test(pathname))) return null;

  return (
    <nav
      aria-label="Primary"
      className="flex shrink-0 items-stretch border-t border-line bg-bg/85 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150 md:hidden"
    >
      {children}
    </nav>
  );
}
