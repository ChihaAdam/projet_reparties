import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authService } from '../services/authService';
import { chatService, type Chat } from '../services/chatService';
import { AuthProvider, useAuth } from './useAuth';
import { useChats } from './useChats';

vi.mock('../services/authService', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
  },
}));

vi.mock('../services/chatService', () => ({
  chatService: {
    listChats: vi.fn(),
    createChat: vi.fn(),
    getChat: vi.fn(),
    sendMessage: vi.fn(),
  },
}));

const loginMock = vi.mocked(authService.login);
const listMock = vi.mocked(chatService.listChats);

const aliceSession = { token: 'alice-token', userId: 1, username: 'alice' };
const bobSession = { token: 'bob-token', userId: 2, username: 'bob' };
const aliceChat: Chat = { id: 10, title: 'Conversation Alice', createdAt: 1000 };
const bobChat: Chat = { id: 20, title: 'Conversation Bob', createdAt: 2000 };

function createWrapper(queryClient: QueryClient) {
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}

describe('isolation des conversations entre comptes', () => {
  beforeEach(() => {
    window.localStorage.clear();
    loginMock.mockReset();
    listMock.mockReset();
  });

  it('ne montre jamais les conversations du compte precedent', async () => {
    loginMock.mockResolvedValueOnce(aliceSession).mockResolvedValueOnce(bobSession);
    listMock.mockResolvedValueOnce([aliceChat]).mockResolvedValueOnce([bobChat]);

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
    const { result } = renderHook(
      () => ({ auth: useAuth(), chats: useChats() }),
      { wrapper: createWrapper(queryClient) },
    );

    await act(async () => {
      await result.current.auth.login({ email: 'alice@example.com', password: 'motdepasse123' });
    });
    await waitFor(() => expect(result.current.chats.chats).toEqual([aliceChat]));
    expect(queryClient.getQueryData(['chats', 1])).toEqual([aliceChat]);

    act(() => {
      result.current.auth.logout();
    });
    expect(queryClient.getQueryData(['chats', 1])).toBeUndefined();
    expect(result.current.chats.chats).toEqual([]);

    await act(async () => {
      await result.current.auth.login({ email: 'bob@example.com', password: 'motdepasse123' });
    });

    expect(result.current.auth.session).toEqual(bobSession);
    await waitFor(() => expect(result.current.chats.chats).toEqual([bobChat]));
    expect(result.current.chats.chats).not.toContain(aliceChat);
    expect(listMock).toHaveBeenCalledTimes(2);
  });
});
