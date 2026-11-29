import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/errors';
import { saveSession } from '../auth/session';
import { chatService } from '../services/chatService';
import { AuthProvider } from './useAuth';
import { useChats } from './useChats';

vi.mock('../services/chatService', () => ({
  chatService: {
    listChats: vi.fn(),
    createChat: vi.fn(),
    getChat: vi.fn(),
    sendMessage: vi.fn(),
  },
}));

const listMock = vi.mocked(chatService.listChats);
const createMock = vi.mocked(chatService.createChat);

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}

const existingChat = { id: 1, title: 'Nouveau chat', createdAt: 1000 };
const createdChat = { id: 2, title: 'Mon chat', createdAt: 2000 };

describe('useChats', () => {
  beforeEach(() => {
    window.localStorage.clear();
    saveSession({ token: 'token', userId: 1, username: 'alice' });
    listMock.mockReset();
    createMock.mockReset();
  });

  it('charge la liste des chats', async () => {
    listMock.mockResolvedValue([existingChat]);

    const { result } = renderHook(() => useChats(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.chats).toEqual([existingChat]));
  });

  it('ajoute le chat cree a la fin de la liste', async () => {
    listMock.mockResolvedValue([existingChat]);
    createMock.mockResolvedValue(createdChat);

    const { result } = renderHook(() => useChats(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.chats).toEqual([existingChat]));

    await act(async () => {
      await result.current.createChat('Mon chat');
    });

    expect(createMock).toHaveBeenCalledWith('Mon chat');
    await waitFor(() => expect(result.current.chats).toEqual([existingChat, createdChat]));
  });

  it('expose l erreur de creation', async () => {
    const error = new ApiError('VALIDATION_ERROR', 'Vérifiez les champs saisis');
    listMock.mockResolvedValue([]);
    createMock.mockRejectedValue(error);

    const { result } = renderHook(() => useChats(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.chats).toEqual([]));

    await act(async () => {
      await expect(result.current.createChat()).rejects.toBe(error);
    });

    await waitFor(() => expect(result.current.error).toBe(error));
  });
});
