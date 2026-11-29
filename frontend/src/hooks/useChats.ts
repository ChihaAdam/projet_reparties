import { useQuery } from '@tanstack/react-query';
import { chatService } from '../services/chatService';
import { useAuth } from './useAuth';

export function chatsQueryKey(userId: number) {
  return ['chats', userId] as const;
}

export function useChats() {
  const { session } = useAuth();
  const queryKey = chatsQueryKey(session?.userId ?? 0);
  const chatsQuery = useQuery({
    queryKey,
    queryFn: chatService.listChats,
    enabled: session !== null,
  });

  return {
    chats: chatsQuery.data ?? [],
    isLoading: chatsQuery.isLoading,
    isFetched: chatsQuery.isFetched,
    error: chatsQuery.error,
  };
}
