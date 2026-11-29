import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('api client refresh interceptor', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('tente un refresh puis rejoue la requete', async () => {
    const session = await import('../auth/session');
    session.clearSession();
    session.saveSession({ accessToken: 'old-token', userId: 1, username: 'alice' });
    const { apiClient } = await import('./client');

    const adapter = vi.fn()
      .mockRejectedValueOnce({
        isAxiosError: true,
        config: { url: '/api/chats', headers: {} },
        response: { status: 401, data: { error: { code: 'INVALID_TOKEN' } } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { accessToken: 'new-token', userId: 1, username: 'alice' },
        headers: {},
        config: { url: '/api/auth/refresh', headers: {} },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: [],
        headers: {},
        config: { url: '/api/chats', headers: {} },
      });

    apiClient.defaults.adapter = adapter as never;
    const response = await apiClient.get('/api/chats');

    expect(response.status).toBe(200);
    expect(adapter).toHaveBeenCalledTimes(3);
    expect(session.readSession()?.accessToken).toBe('new-token');
  });

  it('nettoie la session si le refresh echoue', async () => {
    const session = await import('../auth/session');
    session.clearSession();
    session.saveSession({ accessToken: 'old-token', userId: 1, username: 'alice' });
    const unauthorized = vi.fn();
    window.addEventListener('auth:unauthorized', unauthorized);
    const { apiClient } = await import('./client');

    const adapter = vi.fn()
      .mockRejectedValueOnce({
        isAxiosError: true,
        config: { url: '/api/chats', headers: {} },
        response: { status: 401, data: { error: { code: 'TOKEN_EXPIRED' } } },
      })
      .mockRejectedValueOnce({
        isAxiosError: true,
        config: { url: '/api/auth/refresh', headers: {} },
        response: { status: 401, data: { error: { code: 'TOKEN_EXPIRED' } } },
      });

    apiClient.defaults.adapter = adapter as never;
    await expect(apiClient.get('/api/chats')).rejects.toBeDefined();
    expect(session.readSession()).toBeNull();
    expect(unauthorized).toHaveBeenCalled();
    window.removeEventListener('auth:unauthorized', unauthorized);
  });
});
