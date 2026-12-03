import type { MessageView } from "./message";
import type { Tone } from "./tone";

export type RealtimeEventMap = {
  "message.created": {
    conversationId: string;
    messageId: string;
    senderId: string | null;
    message?: MessageView;
  };
  "message.updated": {
    conversationId: string;
    messageId: string;
    message?: MessageView;
  };
  "message.deleted": {
    conversationId: string;
    messageId: string;
    message?: MessageView;
  };
  "receipt.updated": {
    conversationId: string;
    userId: string;
    lastReadAt: string | null;
    lastDeliveredAt: string | null;
  };
  typing: {
    conversationId: string;
    userId: string;
    name: string;
    initials: string;
    tone: Tone;
  };
  presence: { userId: string; online: boolean; lastSeenAt: string | null };
  "member.changed": { conversationId: string; userId: string };
  "conversation.updated": { conversationId: string };
  "story.created": { storyId: string; authorId: string };
  "story.deleted": { storyId: string; authorId: string };
  "story.viewed": { storyId: string; views: number; likes: number };
  resync: { reason: string };
};

export type RealtimeEventType = keyof RealtimeEventMap;

export type RealtimeEvent = {
  [K in RealtimeEventType]: { id: string; type: K; data: RealtimeEventMap[K] };
}[RealtimeEventType];
