import { ApertureIcon } from "@/components/icons/aperture-icon";
import { ContactIcon } from "@/components/icons/contact-icon";
import { MessageCircleIcon } from "@/components/icons/message-circle-icon";
import { SettingsIcon } from "@/components/icons/settings-icon";
import { UsersIcon } from "@/components/icons/users-icon";
import { NavLink } from "./nav-link";
import { TabBarFrame } from "./tab-bar-frame";

export function TabBar() {
  return (
    <TabBarFrame>
      <NavLink
        href="/chats"
        match="/chats"
        label="Chats"
        variant="tab"
        liveUnread
      >
        <MessageCircleIcon size={22} />
      </NavLink>
      <NavLink href="/stories" match="/stories" label="Stories" variant="tab">
        <ApertureIcon size={22} />
      </NavLink>
      <NavLink href="/people" match="/people" label="People" variant="tab">
        <ContactIcon size={22} />
      </NavLink>
      <NavLink
        href="/groups/new"
        match="/groups"
        label="New group"
        variant="tab"
      >
        <UsersIcon size={22} />
      </NavLink>
      <NavLink
        href="/settings"
        match="/settings"
        label="Settings"
        variant="tab"
      >
        <SettingsIcon size={22} />
      </NavLink>
    </TabBarFrame>
  );
}
