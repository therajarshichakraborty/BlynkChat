import Image, { type StaticImageData } from "next/image";
import { LogoMark } from "@/components/ui/logo";
import { cn } from "@/lib/utils/cn";
import canyonImage from "@/public/images/canyon.jpg";
import heroImage from "@/public/images/hero.jpg";

export type AuthPanelVariant = "login" | "signup" | "recover";

type PanelContent = {
  image: StaticImageData;
  status: string;
  title: string;
  accent: string;
  body: string;
  chips: string[];
};

const panels: Record<AuthPanelVariant, PanelContent> = {
  login: {
    image: heroImage,
    status: "Live",
    title: "Pick up right",
    accent: "where you left off.",
    body: "Your chats, groups and read state, exactly as you left them on every device.",
    chips: [],
  },
  signup: {
    image: canyonImage,
    status: "Free forever",
    title: "Say more.",
    accent: "Wait less.",
    body: "Create an account and start talking in real time with the people who matter.",
    chips: ["Direct messages", "Groups", "Read receipts"],
  },
  recover: {
    image: heroImage,
    status: "Secure",
    title: "Locked out?",
    accent: "It happens.",
    body: "Reset your password and you will be back in your conversations in a minute.",
    chips: [],
  },
};

type AuthPanelProps = {
  variant: AuthPanelVariant;
  className?: string;
};

export function AuthPanel({ variant, className }: AuthPanelProps) {
  const panel = panels[variant];
  return (
    <aside
      aria-hidden="true"
      className={cn(
        "relative isolate flex flex-col justify-between overflow-hidden rounded-[28px] p-10 text-white",
        className,
      )}
    >
      <Image
        src={panel.image}
        alt=""
        fill
        priority
        placeholder="blur"
        sizes="50vw"
        className="-z-20 animate-settle object-cover"
      />
      <span className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(6,12,24,0.35),rgba(6,12,24,0.05)_35%,rgba(6,12,24,0.2)_55%,rgba(6,12,24,0.78))]" />
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2.5">
          <LogoMark size="sm" tone="light" />
          <span className="text-lg font-semibold tracking-tight">
            BlynkChat
          </span>
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-3 py-1 text-xs font-medium backdrop-blur-md">
          <span className="relative inline-flex size-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#4fe39a]/70" />
            <span className="relative size-1.5 rounded-full bg-[#4fe39a]" />
          </span>
          {panel.status}
        </span>
      </div>
      <div className="max-w-md">
        <p className="animate-rise text-4xl leading-[1.05] font-semibold tracking-[-1.2px] [animation-delay:200ms] xl:text-5xl">
          {panel.title}
          <span className="block text-white/70">{panel.accent}</span>
        </p>
        <p className="mt-5 animate-rise text-md text-white/80 [animation-delay:320ms]">
          {panel.body}
        </p>
        {panel.chips.length > 0 ? (
          <ul className="mt-6 flex animate-rise flex-wrap gap-2 [animation-delay:440ms]">
            {panel.chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-sm font-medium backdrop-blur-md"
              >
                {chip}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </aside>
  );
}
