import type { Metadata } from "next";
import { ChatView } from "@/components/chat/chat-view";
import { getConversation } from "@/lib/data/chats";
import { requireUser } from "@/lib/server/session";

type ChatPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: ChatPageProps): Promise<Metadata> {
  const user = await requireUser();
  const { id } = await params;
  const conversation = await getConversation(user.id, id);
  return conversation
    ? {
        title: conversation.title,
        description: `Your conversation with ${conversation.title} on BlynkChat.`,
      }
    : { title: "Chat not found" };
}

export default async function ChatPage({ params }: ChatPageProps) {
  const user = await requireUser();
  const { id } = await params;
  return <ChatView userId={user.id} conversationId={id} />;
}
