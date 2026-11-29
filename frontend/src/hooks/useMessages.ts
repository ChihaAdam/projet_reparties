import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chatService, type Chat, type ChatDetail } from '../services/chatService';
import { useAuth } from './useAuth';
import { chatsQueryKey } from './useChats';

type SendInput = {
  chatId: number | null;
  content: string;
  onChatCreated?: (chat: ChatDetail) => void;
};

export function messagesQueryKey(userId: number, chatId: number) {
  return ['chats', userId, chatId, 'messages'] as const;
}

export function useMessages(
  chatId: number | null,
  onChatCreated?: (chat: ChatDetail) => void,
) {
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const [pendingContent, setPendingContent] = useState<string | null>(null);
  const activeChatId = chatId ?? 0;
  const queryKey = messagesQueryKey(session?.userId ?? 0, activeChatId);

  const messagesQuery = useQuery({
    queryKey,
    queryFn: () => chatService.getChat(activeChatId),
    select: (detail) => detail.messages,
    enabled: chatId !== null && session !== null,
  });

  const sendMutation = useMutation({
    mutationFn: async ({ chatId, content }: SendInput): Promise<ChatDetail | null> => {
      if (chatId === null) {
        return chatService.startChat(content);
      }
      await chatService.sendMessage(chatId, content);
      return null;
    },
    onMutate: ({ content }) => setPendingContent(content),
    onSuccess: (detail, { chatId, onChatCreated }) => {
      const userId = session?.userId ?? 0;
      if (chatId !== null) {
        queryClient.invalidateQueries({ queryKey: messagesQueryKey(userId, chatId) });
        return;
      }
      if (detail === null) {
        return;
      }
      const chat: Chat = { id: detail.id, title: detail.title, createdAt: detail.createdAt };
      queryClient.setQueryData<Chat[]>(chatsQueryKey(userId), (current) => [
        ...(current ?? []),
        chat,
      ]);
      queryClient.invalidateQueries({ queryKey: chatsQueryKey(userId) });
      queryClient.setQueryData(messagesQueryKey(userId, detail.id), detail);
      onChatCreated?.(detail);
    },
    onSettled: () => setPendingContent(null),
  });

  useEffect(() => {
    setPendingContent(null);
  }, [chatId]);

  return {
    messages: messagesQuery.data ?? [],
    isLoading: messagesQuery.isLoading,
    pendingContent,
    waiting: sendMutation.isPending,
    error: messagesQuery.error ?? sendMutation.error,
    sendMessage: (content: string) => {
      sendMutation.mutate({ chatId, content, onChatCreated });
    },
  };
}
