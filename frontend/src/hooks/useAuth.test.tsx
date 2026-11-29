import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readSession, UNAUTHORIZED_EVENT, clearSession } from '../auth/session';
import { authService } from '../services/authService';
import { AuthProvider, useAuth } from './useAuth';

vi.mock('../services/authService', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    refresh: vi.fn(),
    logout: vi.fn(),
  },
}));

const loginMock = vi.mocked(authService.login);
const registerMock = vi.mocked(authService.register);
const refreshMock = vi.mocked(authService.refresh);
const logoutMock = vi.mocked(authService.logout);
const session = { accessToken: 'token', userId: 1, username: 'alice' };

let queryClient: QueryClient;

function createWrapper() {
  queryClient = new QueryClient({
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

describe('useAuth', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearSession();
    loginMock.mockReset();
    registerMock.mockReset();
    refreshMock.mockReset();
    logoutMock.mockReset();
    refreshMock.mockRejectedValue(new Error('no session'));
    logoutMock.mockResolvedValue(undefined);
  });

  it('connecte et persiste la session', async () => {
    loginMock.mockResolvedValue(session);
    const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isBootstrapping).toBe(false));

    await act(async () => {
      await result.current.login({ email: 'alice@example.com', password: 'motdepasse123' });
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.session).toEqual(session);
    expect(readSession()).toEqual(session);
  });

  it('inscrit et persiste la session', async () => {
    registerMock.mockResolvedValue(session);
    const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isBootstrapping).toBe(false));

    await act(async () => {
      await result.current.register({
        username: 'alice',
        email: 'alice@example.com',
        password: 'motdepasse123',
      });
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(readSession()).toEqual(session);
  });

  it('deconnecte et efface la session', async () => {
    refreshMock.mockResolvedValueOnce(session);
    const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isBootstrapping).toBe(false));

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(readSession()).toBeNull();
  });

  it('reagit a une reponse 401', async () => {
    refreshMock.mockResolvedValueOnce(session);
    const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isBootstrapping).toBe(false));

    expect(result.current.isAuthenticated).toBe(true);
    queryClient.setQueryData(['chats', 1], [{ id: 1 }]);

    act(() => {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(readSession()).toBeNull();
    expect(queryClient.getQueryData(['chats', 1])).toBeUndefined();
  });

  it('vide le cache des conversations a chaque changement de compte', async () => {
    const aliceSession = { accessToken: 'alice-token', userId: 1, username: 'alice' };
    const bobSession = { accessToken: 'bob-token', userId: 2, username: 'bob' };
    loginMock.mockResolvedValueOnce(aliceSession).mockResolvedValueOnce(bobSession);

    const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isBootstrapping).toBe(false));
    queryClient.setQueryData(['chats', 1], [{ id: 1, title: 'Prive Alice', createdAt: 1000 }]);

    await act(async () => {
      await result.current.login({ email: 'alice@example.com', password: 'motdepasse123' });
    });
    expect(queryClient.getQueryData(['chats', 1])).toBeUndefined();

    queryClient.setQueryData(['chats', 2], [{ id: 2, title: 'Prive Bob', createdAt: 2000 }]);
    await act(async () => {
      await result.current.logout();
    });
    expect(queryClient.getQueryData(['chats', 2])).toBeUndefined();

    await act(async () => {
      await result.current.login({ email: 'bob@example.com', password: 'motdepasse123' });
    });
    expect(result.current.session).toEqual(bobSession);
    expect(readSession()).toEqual(bobSession);
    expect(queryClient.getQueryData(['chats', 1])).toBeUndefined();
    expect(queryClient.getQueryData(['chats', 2])).toBeUndefined();
  });
});
