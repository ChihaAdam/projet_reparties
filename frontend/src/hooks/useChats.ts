import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chatService, type Chat } from '../services/chatService';

export const chatsQueryKey = ['chats'] as const;

export function useChats() {
  const queryClient = useQueryClient();
  const chatsQuery = useQuery({
    queryKey: chatsQueryKey,
    queryFn: chatService.listChats,
  });
  const createMutation = useMutation({
    mutationFn: (title?: string) => chatService.createChat(title),
    onSuccess: (chat) => {
      queryClient.setQueryData<Chat[]>(chatsQueryKey, (current) => [...(current ?? []), chat]);
    },
  });

  return {
    chats: chatsQuery.data ?? [],
    isLoading: chatsQuery.isLoading,
    isFetched: chatsQuery.isFetched,
    createChat: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    error: createMutation.error,
  };
}
