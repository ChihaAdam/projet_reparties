import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chatService, type Chat } from '../services/chatService';
import { useAuth } from './useAuth';

export function chatsQueryKey(userId: number) {
  return ['chats', userId] as const;
}

export function useChats() {
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const queryKey = chatsQueryKey(session?.userId ?? 0);
  const chatsQuery = useQuery({
    queryKey,
    queryFn: chatService.listChats,
    enabled: session !== null,
  });
  const createMutation = useMutation({
    mutationFn: (title?: string) => chatService.createChat(title),
    onSuccess: (chat) => {
      queryClient.setQueryData<Chat[]>(queryKey, (current) => [...(current ?? []), chat]);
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
