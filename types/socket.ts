import type { Socket } from "socket.io";
import type { RealtimeEvent } from "./realtime";

export type ServerToClientEvents = {
  event: (event: RealtimeEvent) => void;
};

export type ClientToServerEvents = {
  typing: (payload: { conversationId: string }) => void;
};

export type SocketData = {
  userId: string;
};

export type RelaySocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  SocketData
>;

export type RelayGateway = {
  authenticate: (socket: RelaySocket) => Promise<string | null>;
  connect: (socket: RelaySocket) => void;
};

export const socketPath = "/socket.io";
