import type { StoryReplyView } from "./story";
import type { Tone } from "./tone";

export type MessageKindView = "text" | "system";

export type DeliveryStatus =
  "sending" | "sent" | "delivered" | "read" | "failed";

export type SenderView = {
  id: string;
  name: string;
  username: string;
  initials: string;
  tone: Tone;
  image: string | null;
};

export type ReplyView = {
  id: string;
  author: string;
  text: string;
};

export type MessageView = {
  id: string;
  conversationId: string;
  clientId: string | null;
  sender: SenderView | null;
  kind: MessageKindView;
  body: string;
  createdAt: string;
  editedAt: string | null;
  deleted: boolean;
  replyTo: ReplyView | null;
  story: StoryReplyView | null;
};

export type MessagePage = {
  messages: MessageView[];
  nextCursor: string | null;
};

export type ReceiptView = {
  userId: string;
  lastReadAt: string | null;
  lastDeliveredAt: string | null;
};
