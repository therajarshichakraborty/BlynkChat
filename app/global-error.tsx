"use client";

import "./globals.css";
import { ErrorScreen } from "@/components/ui/error-screen";

type GlobalErrorProps = {
  reset: () => void;
};

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="en" data-theme="light">
      <body>
        <main id="main" className="flex min-h-dvh bg-bg text-fg">
          <ErrorScreen reset={reset} homeHref="/" />
        </main>
      </body>
    </html>
  );
}
