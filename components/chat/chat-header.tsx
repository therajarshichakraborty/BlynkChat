import type { ReactNode } from "react";
import { ChevronLeftIcon } from "@/components/icons/chevron-left-icon";
import { SidePanelTrigger } from "@/components/shell/side-panel";
import { IconLink } from "@/components/ui/icon-link";
import type { ConversationView } from "@/types/conversation";
import { ChatHeaderAvatar, ChatSubtitle } from "./chat-subtitle";

type ChatHeaderProps = {
  conversation: ConversationView;
  panelLabel: string;
  children?: ReactNode;
};

export function ChatHeader({
  conversation,
  panelLabel,
  children,
}: ChatHeaderProps) {
  return (
    <header className="relative z-20 flex h-16 shrink-0 items-center gap-2 border-b border-line bg-bg/80 px-2 backdrop-blur-xl backdrop-saturate-150 md:h-18 md:gap-3 md:px-6">
      <IconLink href="/chats" label="Back to chats" className="md:hidden">
        <ChevronLeftIcon size={22} />
      </IconLink>
      <div className="relative flex min-w-0 items-center md:-ml-2">
        <SidePanelTrigger label={panelLabel} />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-xl transition-colors duration-200 peer-hover:bg-raised/60"
        />
        <div className="pointer-events-none relative flex min-w-0 items-center gap-3 py-1 pr-2 md:pl-2">
          <ChatHeaderAvatar />
          <div className="flex min-w-0 flex-col">
            <h1 className="truncate text-md font-semibold tracking-tight md:text-lg">
              {conversation.title}
            </h1>
            <ChatSubtitle />
          </div>
        </div>
      </div>
      <span className="flex-1" />
      {children}
    </header>
  );
}
