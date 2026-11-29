import { DevicesIcon } from "@/components/icons/devices-icon";
import { HeartIcon } from "@/components/icons/heart-icon";
import { MessageCircleIcon } from "@/components/icons/message-circle-icon";
import { ShieldIcon } from "@/components/icons/shield-icon";
import { UsersIcon } from "@/components/icons/users-icon";
import { ButtonLink } from "@/components/ui/button-link";
import { SectionEyebrow } from "./section-eyebrow";
import { StatCard } from "./stat-card";

const stats = [
  { icon: MessageCircleIcon, value: "1:1", label: "Direct messages" },
  { icon: UsersIcon, value: "Groups", label: "With admins and roles" },
  { icon: DevicesIcon, value: "3", label: "Platforms, one account" },
  { icon: ShieldIcon, value: "0", label: "Ads. Ever." },
];

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="mx-auto max-w-page scroll-mt-20 px-4 pb-20 md:px-8 md:pb-28"
    >
      <div className="grid gap-10 rounded-xl border border-line bg-card p-6 shadow-sm md:p-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div className="flex flex-col items-start">
          <SectionEyebrow icon={<HeartIcon size={14} />}>
            About BlynkChat
          </SectionEyebrow>
          <h2
            id="about-title"
            className="mt-5 text-3xl font-semibold md:text-4xl"
          >
            Built for people who
            <br className="max-sm:hidden" /> talk, build and ship together.
          </h2>
          <p className="mt-5 max-w-xl text-md text-muted">
            BlynkChat started as a weekend project between friends tired of
            juggling five chat apps. Today it is one calm, fast place for direct
            messages and groups, designed with the same care as the tools you
            love.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/signup" variant="dark">
              Create your account
            </ButtonLink>
            <ButtonLink href="/#features" variant="outline">
              See what it does
            </ButtonLink>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-3 md:gap-4">
          {stats.map(({ icon: StatIcon, value, label }) => (
            <StatCard
              key={label}
              icon={<StatIcon size={20} />}
              value={value}
              label={label}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
