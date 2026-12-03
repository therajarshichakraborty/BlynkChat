import { CameraIcon } from "@/components/icons/camera-icon";
import { DevicesIcon } from "@/components/icons/devices-icon";
import { UsersIcon } from "@/components/icons/users-icon";
import { ZapIcon } from "@/components/icons/zap-icon";
import { AvatarStack } from "@/components/ui/avatar-stack";
import type { AvatarPerson } from "@/types/user";
import { DevicesPreview } from "./devices-preview";
import { FeatureCard } from "./feature-card";
import { ProfilePreview } from "./profile-preview";
import { RealtimePreview } from "./realtime-preview";

const groupSample: AvatarPerson[] = [
  { initials: "AS", tone: "blue" },
  { initials: "KM", tone: "violet" },
  { initials: "MI", tone: "sky" },
  { initials: "RM", tone: "teal" },
  { initials: "IV", tone: "slate" },
  { initials: "DK", tone: "orange" },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="mx-auto max-w-page scroll-mt-20 px-4 py-20 md:px-8 md:py-24"
    >
      <div className="reveal flex flex-col items-center text-center">
        <h2 id="features-title" className="text-3xl font-semibold md:text-5xl">
          One app for every
          <br />
          <span className="bg-linear-to-b from-fg to-muted bg-clip-text text-transparent">
            conversation you have
          </span>
        </h2>
        <p className="mt-5 max-w-xl text-md text-muted md:text-lg">
          From quick DMs to busy groups, BlynkChat keeps every conversation
          fast, calm and beautifully organized.
        </p>
      </div>
      <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <FeatureCard
          id="realtime"
          icon={<ZapIcon size={16} />}
          title="Real-time, really"
          description="Messages, typing indicators and read receipts land the moment they happen. No refresh, no lag."
          className="md:col-span-2 md:grid md:grid-cols-2 md:gap-x-8"
        >
          <dl className="flex gap-6 md:col-start-1 md:row-start-2 md:self-end">
            <div>
              <dt className="sr-only">Edit window</dt>
              <dd className="text-3xl font-semibold">
                15<span className="text-base text-muted"> min</span>
              </dd>
              <dd className="text-xs text-muted">to edit a message</dd>
            </div>
            <div className="border-l border-line pl-6">
              <dt className="sr-only">Delete window</dt>
              <dd className="text-3xl font-semibold">
                1<span className="text-base text-muted"> hr</span>
              </dd>
              <dd className="text-xs text-muted">to delete for everyone</dd>
            </div>
          </dl>
          <div className="md:col-start-2 md:row-span-2 md:row-start-1">
            <RealtimePreview />
          </div>
        </FeatureCard>
        <FeatureCard
          id="groups"
          icon={<UsersIcon size={16} />}
          title="Groups that stay organized"
          description="Start a group in seconds. Add people, promote admins, and change the name, description and photo whenever you like."
        >
          <AvatarStack
            people={groupSample}
            size="lg"
            extra="+12"
            className="mt-auto"
          />
        </FeatureCard>
        <FeatureCard
          id="profile"
          icon={<CameraIcon size={16} />}
          title="Make it yours"
          description="Crop a profile photo, write a short bio and choose light or dark. Your look follows you to every device."
        >
          <ProfilePreview />
        </FeatureCard>
        <FeatureCard
          id="sync"
          icon={<DevicesIcon size={16} />}
          title="Synced on every screen"
          description="Start on your phone, pick it up on the iPad, finish at your desk. Read a chat anywhere and the badge clears everywhere, in the same breath."
          className="md:col-span-2 md:grid md:grid-cols-[1fr_1.35fr] md:items-center md:gap-x-10"
        >
          <DevicesPreview />
        </FeatureCard>
      </div>
    </section>
  );
}
