import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/errors';
import { clearSession } from '../auth/session';
import { authService } from '../services/authService';
import { chatService } from '../services/chatService';
import { AuthProvider } from './useAuth';
import { useChats } from './useChats';

vi.mock('../services/authService', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    refresh: vi.fn(),
    logout: vi.fn(),
  },
}));

vi.mock('../services/chatService', () => ({
  chatService: {
    listChats: vi.fn(),
    startChat: vi.fn(),
    getChat: vi.fn(),
    sendMessage: vi.fn(),
  },
}));

const listMock = vi.mocked(chatService.listChats);
const refreshMock = vi.mocked(authService.refresh);
const session = { accessToken: 'token', userId: 1, username: 'alice' };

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

describe('useChats', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearSession();
    listMock.mockReset();
    refreshMock.mockReset();
    refreshMock.mockResolvedValue(session);
  });

  it('charge la liste des chats', async () => {
    listMock.mockResolvedValue([existingChat]);

    const { result } = renderHook(() => useChats(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.chats).toEqual([existingChat]));
    expect(listMock).toHaveBeenCalledTimes(1);
  });

  it('expose l erreur de chargement', async () => {
    const error = new ApiError('INTERNAL_ERROR', 'Service indisponible');
    listMock.mockRejectedValue(error);

    const { result } = renderHook(() => useChats(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.error).toBe(error));
  });
});
