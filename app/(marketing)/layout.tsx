import type { ReactNode } from "react";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div id="top" className="relative flex min-h-dvh flex-col overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-160 bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,var(--hero-fade),transparent_70%)] opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-[calc(100%-32px)] max-w-page -translate-x-1/2 border-x border-dashed border-line max-md:hidden"
      />
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
