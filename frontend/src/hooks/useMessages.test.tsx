import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/errors';
import { saveSession } from '../auth/session';
import { chatService, type Message } from '../services/chatService';
import { AuthProvider } from './useAuth';
import { useMessages } from './useMessages';

vi.mock('../services/chatService', () => ({
  chatService: {
    listChats: vi.fn(),
    startChat: vi.fn(),
    getChat: vi.fn(),
    sendMessage: vi.fn(),
  },
}));

const getMock = vi.mocked(chatService.getChat);
const startMock = vi.mocked(chatService.startChat);
const sendMock = vi.mocked(chatService.sendMessage);

function createWrapper(queryClient?: QueryClient) {
  const client = queryClient ?? new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}

function detail(messages: Message[]) {
  return { id: 1, title: 'Nouveau chat', createdAt: 1000, messages };
}

const userMessage: Message = { id: 2, author: 'user', content: 'Bonjour', createdAt: 2000 };
const assistantMessage: Message = {
  id: 3,
  author: 'assistant',
  content: 'Bonjour !',
  createdAt: 3000,
};

describe('useMessages', () => {
  beforeEach(() => {
    window.localStorage.clear();
    saveSession({ token: 'token', userId: 1, username: 'alice' });
    getMock.mockReset();
    startMock.mockReset();
    sendMock.mockReset();
  });

  it('charge les messages du chat selectionne', async () => {
    getMock.mockResolvedValue(detail([userMessage, assistantMessage]));

    const { result } = renderHook(() => useMessages(1), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.messages).toEqual([userMessage, assistantMessage]));
    expect(getMock).toHaveBeenCalledWith(1);
  });

  it('ne charge rien sans chat selectionne', () => {
    const { result } = renderHook(() => useMessages(null), { wrapper: createWrapper() });

    expect(getMock).not.toHaveBeenCalled();
    expect(result.current.messages).toEqual([]);
  });

  it('affiche le message en attente puis recharge la conversation', async () => {
    getMock.mockResolvedValue(detail([]));
    let resolveSend: (message: Message) => void = () => {};
    sendMock.mockImplementation(
      () => new Promise<Message>((resolve) => { resolveSend = resolve; }),
    );

    const { result } = renderHook(() => useMessages(1), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.messages).toEqual([]));

    act(() => {
      result.current.sendMessage('Bonjour');
    });

    await waitFor(() => expect(result.current.pendingContent).toBe('Bonjour'));
    expect(result.current.waiting).toBe(true);
    expect(getMock).toHaveBeenCalledTimes(1);

    getMock.mockResolvedValue(detail([userMessage, assistantMessage]));

    await act(async () => {
      resolveSend(assistantMessage);
    });

    await waitFor(() =>
      expect(result.current.messages).toEqual([userMessage, assistantMessage]),
    );
    expect(result.current.pendingContent).toBeNull();
    expect(result.current.waiting).toBe(false);
    expect(sendMock).toHaveBeenCalledWith(1, 'Bonjour');
  });

  it('cree le chat au premier message puis enregistre titre et messages en cache', async () => {
    const firstChat = {
      id: 5,
      title: 'Titre genere',
      createdAt: 1000,
      messages: [userMessage, assistantMessage],
    };
    startMock.mockResolvedValue(firstChat);
    const onChatCreated = vi.fn();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    const { result } = renderHook(() => useMessages(null, onChatCreated), {
      wrapper: createWrapper(queryClient),
    });

    expect(getMock).not.toHaveBeenCalled();

    act(() => {
      result.current.sendMessage('Bonjour');
    });

    await waitFor(() => expect(result.current.waiting).toBe(false));
    expect(startMock).toHaveBeenCalledWith('Bonjour');
    expect(sendMock).not.toHaveBeenCalled();
    expect(onChatCreated).toHaveBeenCalledWith(firstChat);
    expect(queryClient.getQueryData(['chats', 1])).toEqual([
      { id: 5, title: 'Titre genere', createdAt: 1000 },
    ]);
    expect(queryClient.getQueryData(['chats', 1, 5, 'messages'])).toEqual(firstChat);
  });

  it('expose l erreur de chargement', async () => {
    getMock.mockRejectedValue(new ApiError('FORBIDDEN', 'Accès refusé à ce chat'));

    const { result } = renderHook(() => useMessages(1), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.error).toMatchObject({ code: 'FORBIDDEN' }));
  });
});
