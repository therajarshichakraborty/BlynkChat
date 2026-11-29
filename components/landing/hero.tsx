import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons/arrow-right-icon";
import { ChevronRightIcon } from "@/components/icons/chevron-right-icon";
import { DevicesIcon } from "@/components/icons/devices-icon";
import { PlayIcon } from "@/components/icons/play-icon";
import { ZapIcon } from "@/components/icons/zap-icon";
import { ButtonLink } from "@/components/ui/button-link";
import { Tag } from "@/components/ui/tag";
import { RevealHeadline } from "./reveal-headline";

const trust = [
  { icon: ZapIcon, label: "Sub-100ms delivery" },
  { icon: DevicesIcon, label: "Mobile, iPad & desktop" },
];

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto flex max-w-page flex-col items-center px-4 pt-16 pb-20 text-center md:px-8 md:pt-24 md:pb-28"
    >
      <Link
        href="/#video"
        className="inline-flex items-center gap-2.5 rounded-full border border-line bg-card/80 py-1 pr-3 pl-1 text-sm shadow-xs transition-colors duration-150 hover:bg-surface"
      >
        <Tag variant="solid" className="h-6 px-2.5">
          New
        </Tag>
        <span className="text-fg">
          Video calls are coming
          <span className="max-sm:hidden"> to BlynkChat</span>. Join the
          waitlist
        </span>
        <ChevronRightIcon size={16} className="text-muted" />
      </Link>
      <RevealHeadline
        id="hero-title"
        className="mt-8 text-4xl font-semibold sm:text-5xl lg:text-[76px] lg:leading-[1.02] lg:tracking-[-2.2px]"
        lines={[
          { text: "Conversations that" },
          { text: "move at the" },
          {
            text: "speed of thought",
            className:
              "bg-linear-to-b from-muted to-faint bg-clip-text text-transparent",
          },
        ]}
      />
      <p className="mt-6 max-w-2xl text-md text-muted md:text-lg">
        Real-time direct messages and group chats in one fast app.
        <br className="max-md:hidden" /> Synced across mobile, iPad and desktop.
      </p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <ButtonLink href="/signup" size="lg" className="px-7">
          Start chatting free
          <ArrowRightIcon size={18} />
        </ButtonLink>
        <ButtonLink href="/#video" variant="outline" size="lg" className="px-7">
          <PlayIcon size={18} />
          Watch demo
        </ButtonLink>
      </div>
      <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted">
        {trust.map(({ icon: TrustIcon, label }) => (
          <li key={label} className="inline-flex items-center gap-2">
            <TrustIcon size={16} />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
