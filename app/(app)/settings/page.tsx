import type { Metadata } from "next";
import { ProfileForm } from "@/components/settings/profile-form";
import { SettingsSection } from "@/components/settings/settings-section";
import { SignOutButton } from "@/components/settings/sign-out-button";
import { ThemePicker } from "@/components/settings/theme-picker";
import { Avatar } from "@/components/ui/avatar";
import { getProfile } from "@/lib/data/users";
import { requireUser } from "@/lib/server/session";
import { siteName } from "@/lib/site";

export const metadata: Metadata = {
  title: "Settings",
  description: `Manage your ${siteName} profile and theme.`,
};

export default async function SettingsPage() {
  const user = await requireUser();
  const profile = await getProfile(user.id);

  return (
    <main id="main" className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10">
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
          <div className="flex items-center gap-4 border-b border-line py-4">
            <Avatar
              initials={profile.initials}
              tone={profile.tone}
              image={profile.image}
              size="xl"
              online
            />
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{profile.name}</p>
              <p className="truncate text-sm text-muted">@{profile.username}</p>
            </div>
          </div>
          <ProfileForm
            name={profile.name}
            username={profile.username}
            bio={profile.bio}
          />
        </SettingsSection>
        <SettingsSection
          id="settings-theme"
          title="Appearance"
          description="Pick a theme or follow your system setting."
        >
          <ThemePicker />
        </SettingsSection>
        <div className="flex justify-end">
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}
