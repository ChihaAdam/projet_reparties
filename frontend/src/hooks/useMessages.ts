import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chatService } from '../services/chatService';
import { useAuth } from './useAuth';

type SendInput = {
  chatId: number;
  content: string;
};

export function messagesQueryKey(userId: number, chatId: number) {
  return ['chats', userId, chatId, 'messages'] as const;
}

export function useMessages(chatId: number | null) {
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
    mutationFn: ({ chatId, content }: SendInput) => chatService.sendMessage(chatId, content),
    onMutate: ({ content }) => setPendingContent(content),
    onSuccess: (_message, { chatId }) => {
      queryClient.invalidateQueries({ queryKey: messagesQueryKey(session?.userId ?? 0, chatId) });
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
      if (chatId !== null) {
        sendMutation.mutate({ chatId, content });
      }
    },
  };
}
