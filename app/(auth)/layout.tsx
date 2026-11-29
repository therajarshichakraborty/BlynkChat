import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh overflow-x-clip">{children}</div>;
}
