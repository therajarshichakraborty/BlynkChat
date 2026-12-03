"use client";

import { ErrorScreen } from "@/components/ui/error-screen";

type RootErrorProps = {
  reset: () => void;
};

export default function RootError({ reset }: RootErrorProps) {
  return (
    <main id="main" className="flex min-h-dvh">
      <ErrorScreen reset={reset} homeHref="/" />
    </main>
  );
}
