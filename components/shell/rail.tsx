import Link from "next/link";
import { ApertureIcon } from "@/components/icons/aperture-icon";
import { ContactIcon } from "@/components/icons/contact-icon";
import { MessageCircleIcon } from "@/components/icons/message-circle-icon";
import { SettingsIcon } from "@/components/icons/settings-icon";
import { UsersIcon } from "@/components/icons/users-icon";
import { Avatar } from "@/components/ui/avatar";
import { LogoMark } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import type { PersonView } from "@/types/conversation";
import { NavLink } from "./nav-link";

type RailProps = {
  me: PersonView;
};

export function Rail({ me: user }: RailProps) {
  return (
    <nav
      aria-label="App"
      className="flex w-18 shrink-0 flex-col items-center gap-1.5 py-3 max-md:hidden"
    >
      <Link
        href="/"
        aria-label="BlynkChat home"
        className="group/logo mb-5 rounded-lg"
      >
        <LogoMark />
      </Link>
      <NavLink
        href="/chats"
        match="/chats"
        label="Chats"
        variant="rail"
        liveUnread
      >
        <MessageCircleIcon size={22} />
      </NavLink>
      <NavLink href="/stories" match="/stories" label="Stories" variant="rail">
        <ApertureIcon size={22} />
      </NavLink>
      <NavLink href="/people" match="/people" label="People" variant="rail">
        <ContactIcon size={22} />
      </NavLink>
      <NavLink
        href="/groups/new"
        match="/groups"
        label="New group"
        variant="rail"
      >
        <UsersIcon size={22} />
      </NavLink>
      <div className="mt-auto flex flex-col items-center gap-2">
        <ThemeToggle className="size-11" />
        <NavLink
          href="/settings"
          match="/settings"
          label="Settings"
          variant="rail"
        >
          <SettingsIcon size={22} />
        </NavLink>
        <Link
          href="/settings"
          aria-label={`${user.name}, profile settings`}
          className="mt-1 grid size-9 place-items-center rounded-full ring-2 ring-transparent ring-offset-2 ring-offset-bg transition-[box-shadow] duration-200 hover:ring-accent-line"
        >
          <Avatar
            initials={user.initials}
            tone={user.tone}
            image={user.image}
            size="md"
            online
            className="block leading-none"
          />
        </Link>
      </div>
    </nav>
  );
}
