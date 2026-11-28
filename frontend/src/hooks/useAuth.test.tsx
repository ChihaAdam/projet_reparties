import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readSession, saveSession, UNAUTHORIZED_EVENT } from '../auth/session';
import { authService } from '../services/authService';
import { AuthProvider, useAuth } from './useAuth';

vi.mock('../services/authService', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
  },
}));

const loginMock = vi.mocked(authService.login);
const registerMock = vi.mocked(authService.register);
const session = { token: 'token', userId: 1, username: 'alice' };

describe('useAuth', () => {
  beforeEach(() => {
    window.localStorage.clear();
    loginMock.mockReset();
    registerMock.mockReset();
  });

  it('connecte et persiste la session', async () => {
    loginMock.mockResolvedValue(session);
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });

    await act(async () => {
      await result.current.login({ email: 'alice@example.com', password: 'motdepasse123' });
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.session).toEqual(session);
    expect(readSession()).toEqual(session);
  });

  it('inscrit et persiste la session', async () => {
    registerMock.mockResolvedValue(session);
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });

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

  it('deconnecte et efface la session', () => {
    saveSession(session);
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });

    act(() => {
      result.current.logout();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(readSession()).toBeNull();
  });

  it('reagit a une reponse 401', () => {
    saveSession(session);
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });

    expect(result.current.isAuthenticated).toBe(true);

    act(() => {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(readSession()).toBeNull();
  });
});
