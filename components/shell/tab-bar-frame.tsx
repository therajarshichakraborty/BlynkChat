"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const immersive = [
  /^\/chats\/[^/]+$/,
  /^\/groups\/new$/,
  /^\/stories\/(?!archive$)[^/]+$/,
];

export function TabBarFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (immersive.some((pattern) => pattern.test(pathname))) return null;

  return (
    <nav
      aria-label="Primary"
      className="mx-3 mt-1 mb-[max(0.625rem,env(safe-area-inset-bottom))] flex shrink-0 items-stretch rounded-[22px] border border-line bg-bg/80 px-1.5 shadow-lg backdrop-blur-xl backdrop-saturate-150 sm:mx-auto sm:w-full sm:max-w-md md:hidden"
    >
      {children}
    </nav>
  );
}
