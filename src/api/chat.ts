import { createClient } from './http';
import type { ChatContact, MessagePage } from './types';

const http = createClient('chat', 'user');

/** Chat history. Sending and live updates go over the socket (see context/SocketContext). */
export const chatApi = {
  conversations: async () => (await http.get<ChatContact[]>('/inboxUsers')).data,
  /** Newest page, or the page before message `before` (an id). */
  messages: async (otherUserId: string, before?: string) =>
    (await http.get<MessagePage>('/messages', { params: { userId: otherUserId, before } })).data,
};
