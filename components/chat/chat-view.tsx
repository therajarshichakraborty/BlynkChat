import { notFound } from "next/navigation";
import { ChatWallpaperPicker } from "./chat-wallpaper-picker";
import { GroupHero } from "@/components/group/group-hero";
import { GroupManage } from "@/components/group/group-manage";
import {
  SidePanel,
  SidePanelProvider,
  SidePanelToggle,
} from "@/components/shell/side-panel";
import {
  findConversationInfo,
  findMessagePage,
  getConversation,
} from "@/lib/data/chats";
import { getProfile } from "@/lib/data/users";
import { ChatHeader } from "./chat-header";
import { Conversation } from "./conversation";
import { ConversationProvider } from "./conversation-provider";
import { ProfilePanel } from "./profile-panel";

type ChatViewProps = {
  userId: string;
  conversationId: string;
};

export async function ChatView({ userId, conversationId }: ChatViewProps) {
  const [conversation, page, details, me] = await Promise.all([
    getConversation(userId, conversationId),
    findMessagePage(userId, conversationId),
    findConversationInfo(userId, conversationId),
    getProfile(userId),
  ]);
  if (!conversation || !page || !details) notFound();

  const group = conversation.kind === "group";
  const panelLabel =
    conversation.kind === "direct" ? "contact info" : "group info";

  return (
    <SidePanelProvider>
      <ConversationProvider
        key={conversation.id}
        conversation={conversation}
        me={me}
        initialPage={page}
      >
        <main id="main" className="flex min-w-0 flex-1">
          <section
            aria-label={`Conversation with ${conversation.title}`}
            className="relative flex min-w-0 flex-1 flex-col"
          >
            <ChatHeader conversation={conversation} panelLabel={panelLabel}>
              <SidePanelToggle label={panelLabel} />
            </ChatHeader>
            <Conversation />
          </section>
          <SidePanel label={panelLabel}>
            {group ? (
              <div className="flex flex-col">
                <GroupHero conversation={conversation} />
                <GroupManage
                  conversationId={conversation.id}
                  meId={me.id}
                  myRole={conversation.myRole}
                  members={details.members}
                  memberCount={conversation.memberCount}
                />
              </div>
            ) : (
              <ProfilePanel conversation={conversation} details={details} />
            )}
            <ChatWallpaperPicker conversationId={conversation.id} />
          </SidePanel>
        </main>
      </ConversationProvider>
    </SidePanelProvider>
  );
}
