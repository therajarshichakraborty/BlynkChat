"use client";

import { ErrorScreen } from "@/components/ui/error-screen";

type AppErrorProps = {
  reset: () => void;
};

export default function AppError({ reset }: AppErrorProps) {
  return (
    <main id="main" className="flex flex-1 overflow-y-auto">
      <ErrorScreen reset={reset} homeHref="/chats" />
    </main>
  );
}
