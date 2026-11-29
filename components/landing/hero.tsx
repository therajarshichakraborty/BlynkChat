import Image from "next/image";
import { ArrowRightIcon } from "@/components/icons/arrow-right-icon";
import { ButtonLink } from "@/components/ui/button-link";
import heroImage from "@/public/images/hero.jpg";
import { RevealHeadline } from "./reveal-headline";

const trust = ["Sub-100ms delivery", "Mobile, iPad & desktop"];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="px-2 pt-1 md:px-3">
      <div className="relative isolate flex min-h-[min(860px,calc(100dvh-76px))] flex-col items-center justify-center overflow-hidden rounded-[28px] px-4 py-24 text-center text-white md:rounded-[36px] md:px-8">
        <Image
          src={heroImage}
          alt=""
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="-z-20 animate-settle object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,rgba(8,20,40,0.45),transparent_75%),linear-gradient(to_bottom,rgba(6,14,28,0.25),rgba(6,14,28,0.1)_40%,rgba(6,14,28,0.55))]"
        />
        <RevealHeadline
          id="hero-title"
          className="text-4xl font-semibold text-balance drop-shadow-[0_2px_24px_rgba(0,0,0,0.25)] sm:text-6xl lg:text-[84px] lg:leading-[1] lg:tracking-[-2.6px]"
          lines={[
            { text: "Conversations that" },
            { text: "move at the" },
            { text: "speed of thought", className: "text-white/70" },
          ]}
        />
        <p className="mt-7 max-w-xl animate-rise text-md text-white/85 [animation-delay:700ms] md:text-lg">
          Real-time direct messages and group chats in one fast app.
          <br className="max-md:hidden" /> Synced across mobile, iPad and
          desktop.
        </p>
        <div className="mt-9 flex animate-rise flex-wrap items-center justify-center gap-3 [animation-delay:820ms]">
          <ButtonLink
            href="/signup"
            variant="light"
            size="lg"
            className="group/cta px-7"
          >
            Start chatting free
            <ArrowRightIcon
              size={18}
              className="transition-transform duration-300 ease-smooth group-hover/cta:translate-x-0.5"
            />
          </ButtonLink>
          <ButtonLink href="/login" variant="glass" size="lg" className="px-7">
            Log in
          </ButtonLink>
        </div>
        <ul className="mt-9 flex animate-rise flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-white/75 [animation-delay:940ms]">
          {trust.map((label, index) => (
            <li key={label} className="flex items-center gap-3">
              {index > 0 ? (
                <span
                  aria-hidden="true"
                  className="size-1 rounded-full bg-white/50"
                />
              ) : null}
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
