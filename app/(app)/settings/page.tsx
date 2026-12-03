import type { Metadata } from "next";
import { AvatarPicker } from "@/components/settings/avatar-picker";
import { BlockedList } from "@/components/settings/blocked-list";
import { NotificationSettings } from "@/components/settings/notification-settings";
import { Personalize } from "@/components/settings/personalize";
import { ProfileForm } from "@/components/settings/profile-form";
import { SettingsSection } from "@/components/settings/settings-section";
import { SignOutButton } from "@/components/settings/sign-out-button";
import { ThemePicker } from "@/components/settings/theme-picker";
import { getNotificationPreferences } from "@/lib/data/push";
import { getBlockedPeople, getProfile } from "@/lib/data/users";
import { requireUser } from "@/lib/server/session";
import { siteName } from "@/lib/site";

export const metadata: Metadata = {
  title: "Settings",
  description: `Manage your ${siteName} profile, theme, notifications and blocked people.`,
};

export default async function SettingsPage() {
  const user = await requireUser();
  const [profile, blocked, notifications] = await Promise.all([
    getProfile(user.id),
    getBlockedPeople(user.id),
    getNotificationPreferences(user.id),
  ]);

  return (
    <main id="main" className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-6 md:px-8 md:py-10">
        <header className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold">Settings</h1>
          <p className="text-base text-muted">
            Manage how you appear and how {siteName} looks for you.
          </p>
        </header>
        <SettingsSection
          id="settings-profile"
          title="Profile"
          description="This is how people see you in chats and groups."
        >
          <AvatarPicker
            name={profile.name}
            username={profile.username}
            initials={profile.initials}
            tone={profile.tone}
            image={profile.image}
          />
          <ProfileForm
            name={profile.name}
            username={profile.username}
            bio={profile.bio}
          />
        </SettingsSection>
        <SettingsSection
          id="settings-theme"
          title="Appearance"
          description="Theme, colours, wallpaper and how chats feel. Saved on this device."
        >
          <ThemePicker />
          <Personalize />
        </SettingsSection>
        <SettingsSection
          id="settings-notifications"
          title="Notifications"
          description="Choose what you hear about and on which devices."
        >
          <NotificationSettings initial={notifications} />
        </SettingsSection>
        <SettingsSection
          id="settings-blocked"
          title="Blocked"
          description="Blocked people can't message you or see when you're online."
        >
          <BlockedList people={blocked} />
        </SettingsSection>
        <div className="flex justify-end">
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}
