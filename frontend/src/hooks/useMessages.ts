import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chatService } from '../services/chatService';

type SendInput = {
  chatId: number;
  content: string;
};

function messagesQueryKey(chatId: number) {
  return ['chats', chatId, 'messages'] as const;
}

export function useMessages(chatId: number | null) {
  const queryClient = useQueryClient();
  const [pendingContent, setPendingContent] = useState<string | null>(null);
  const activeChatId = chatId ?? 0;

  const messagesQuery = useQuery({
    queryKey: messagesQueryKey(activeChatId),
    queryFn: () => chatService.getChat(activeChatId),
    select: (detail) => detail.messages,
    enabled: chatId !== null,
  });

  const sendMutation = useMutation({
    mutationFn: ({ chatId, content }: SendInput) => chatService.sendMessage(chatId, content),
    onMutate: ({ content }) => setPendingContent(content),
    onSuccess: (_message, { chatId }) => {
      queryClient.invalidateQueries({ queryKey: messagesQueryKey(chatId) });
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
