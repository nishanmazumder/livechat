import type { Socket } from 'socket.io-client';

export type UserId = string;
export type MessageDeliveryStatus = 'sending' | 'sent' | 'failed';

export interface ChatUser {
  _id: UserId;
  username: string;
  email?: string;
  avatar?: string;
}

export interface ChatMessage {
  _id?: string;
  clientMessageId?: string;
  senderId: UserId;
  receiverId: UserId;
  message: string;
  time: string;
  status?: MessageDeliveryStatus;
}

export interface SendMessagePayload {
  clientMessageId: string;
  receiverId: UserId;
  message: string;
}

export type SendMessageAck =
  | { ok: true; message: ChatMessage }
  | { ok: false; error: string };

export interface ServerToClientEvents {
  active_users: (userIds: UserId[]) => void;
  user_messages: (messages: ChatMessage[]) => void;
  receive_message: (message: ChatMessage) => void;
}

export interface ClientToServerEvents {
  load_messages: (receiverId: UserId) => void;
  send_message: (
    payload: SendMessagePayload,
    acknowledge: (response: SendMessageAck) => void
  ) => void;
}

export type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>;
