import { apiClient } from '../api/client';
import { toApiError } from '../api/errors';

export type Chat = {
  id: number;
  title: string;
  createdAt: number;
};

export type MessageAuthor = 'user' | 'assistant';

export type Message = {
  id: number;
  author: MessageAuthor;
  content: string;
  createdAt: number;
};

export type ChatDetail = Chat & {
  messages: Message[];
};

async function request<T>(call: () => Promise<{ data: T }>): Promise<T> {
  try {
    const response = await call();
    return response.data;
  } catch (error) {
    throw toApiError(error);
  }
}

export const chatService = {
  listChats: () => request(() => apiClient.get<Chat[]>('/api/chats')),
  startChat: (content: string) => request(() => apiClient.post<ChatDetail>('/api/chats', { content })),
  getChat: (chatId: number) => request(() => apiClient.get<ChatDetail>(`/api/chats/${chatId}`)),
  sendMessage: (chatId: number, content: string) =>
    request(() => apiClient.post<Message>(`/api/chats/${chatId}/messages`, { content })),
};
