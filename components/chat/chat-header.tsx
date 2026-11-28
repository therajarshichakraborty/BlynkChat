import type { ReactNode } from "react";
import { ChevronLeftIcon } from "@/components/icons/chevron-left-icon";
import { IconLink } from "@/components/ui/icon-link";
import type { ConversationView } from "@/types/conversation";
import { ChatHeaderAvatar, ChatSubtitle } from "./chat-subtitle";

type ChatHeaderProps = {
  conversation: ConversationView;
  children?: ReactNode;
};

export function ChatHeader({ conversation, children }: ChatHeaderProps) {
  return (
    <header className="relative z-20 flex h-16 shrink-0 items-center gap-2 border-b border-line bg-bg/80 px-2 backdrop-blur-xl backdrop-saturate-150 md:h-18 md:gap-3 md:px-6">
      <IconLink href="/chats" label="Back to chats" className="md:hidden">
        <ChevronLeftIcon size={22} />
      </IconLink>
      <ChatHeaderAvatar />
      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="truncate text-md font-semibold tracking-tight md:text-lg">
          {conversation.title}
        </h1>
        <ChatSubtitle />
      </div>
      {children}
    </header>
  );
}
