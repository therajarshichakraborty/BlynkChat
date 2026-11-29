import type { Route } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { roadmap } from "@/lib/roadmap";
import { FooterWordmark } from "./footer-wordmark";

type FooterLink = { href: string; label: string; soon?: boolean };

const callSlugs = new Set([
  "video",
  "audio",
  "voice-notes",
  "media",
  "screen-share",
  "voice-rooms",
]);

function soonLinks(inCalls: boolean): FooterLink[] {
  return roadmap
    .filter((feature) => callSlugs.has(feature.slug) === inCalls)
    .map((feature) => ({
      href: `/${feature.slug}`,
      label: feature.title,
      soon: true,
    }));
}

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Product",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/#realtime", label: "Real-time chat" },
      { href: "/#groups", label: "Groups" },
      { href: "/#profile", label: "Profiles" },
      { href: "/#sync", label: "Every device" },
    ],
  },
  { title: "Calls and media", links: soonLinks(true) },
  { title: "Social", links: soonLinks(false) },
  {
    title: "Account",
    links: [
      { href: "/signup", label: "Create account" },
      { href: "/login", label: "Log in" },
      { href: "/forgot-password", label: "Reset password" },
      { href: "/#about", label: "About" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative border-t border-line">
      <div className="mx-auto grid max-w-page gap-12 px-4 pt-16 pb-12 md:px-8 lg:grid-cols-[1.2fr_2fr]">
        <div className="flex max-w-xs flex-col items-start gap-4">
          <Logo />
          <p className="text-base text-muted">
            Real-time direct messages and groups. Calm, fast and synced on every
            screen.
          </p>
          <Link
            href="/signup"
            className="group/start mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-fg"
          >
            <span className="bg-linear-to-r from-fg to-fg bg-size-[0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 ease-smooth group-hover/start:bg-size-[100%_1px]">
              Start chatting free
            </span>
            <span
              aria-hidden="true"
              className="transition-transform duration-300 ease-smooth group-hover/start:translate-x-0.5"
            >
              →
            </span>
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4">
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="font-mono text-2xs font-medium tracking-[0.14em] text-faint uppercase">
                {column.title}
              </h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href as Route}
                      className="group/link inline-flex items-center gap-2 text-sm text-muted transition-colors duration-200 hover:text-fg"
                    >
                      <span className="transition-transform duration-300 ease-smooth group-hover/link:translate-x-0.5">
                        {link.label}
                      </span>
                      {link.soon ? (
                        <span className="rounded-full border border-line px-1.5 text-[10px] leading-4 text-faint">
                          Soon
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-4 border-t border-line px-4 py-6 md:px-8">
        <p className="text-xs text-muted">
          © 2026 BlynkChat. Made with care in Kolkata.
        </p>
        <a
          href="#top"
          className="group/top inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors duration-200 hover:text-fg"
        >
          Back to top
          <span
            aria-hidden="true"
            className="transition-transform duration-300 ease-smooth group-hover/top:-translate-y-0.5"
          >
            ↑
          </span>
        </a>
      </div>
      <FooterWordmark />
    </footer>
  );
}
