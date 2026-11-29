import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../api/client';
import { authService } from './authService';

vi.mock('../api/client', () => ({
  apiClient: {
    post: vi.fn(),
  },
}));

const postMock = vi.mocked(apiClient.post);

describe('authService', () => {
  beforeEach(() => {
    postMock.mockReset();
  });

  it('envoie les champs d inscription a la gateway', async () => {
    const session = { accessToken: 'token', userId: 1, username: 'alice' };
    postMock.mockResolvedValue({ data: session });

    const result = await authService.register({
      username: 'alice',
      email: 'alice@example.com',
      password: 'motdepasse123',
    });

    expect(result).toEqual(session);
    expect(postMock).toHaveBeenCalledWith('/api/auth/register', {
      username: 'alice',
      email: 'alice@example.com',
      password: 'motdepasse123',
    });
  });

  it('envoie les identifiants de connexion a la gateway', async () => {
    const session = { accessToken: 'token', userId: 1, username: 'alice' };
    postMock.mockResolvedValue({ data: session });

    await authService.login({ email: 'alice@example.com', password: 'motdepasse123' });

    expect(postMock).toHaveBeenCalledWith('/api/auth/login', {
      email: 'alice@example.com',
      password: 'motdepasse123',
    });
  });

  it('transforme une erreur de la gateway en ApiError', async () => {
    postMock.mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 401,
        data: { error: { code: 'INVALID_CREDENTIALS', message: 'Email ou mot de passe incorrect' } },
      },
    });

    await expect(
      authService.login({ email: 'alice@example.com', password: 'incorrect' }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      code: 'INVALID_CREDENTIALS',
      message: 'Email ou mot de passe incorrect',
      status: 401,
    });
  });

  it('signale une erreur reseau', async () => {
    postMock.mockRejectedValue({ isAxiosError: true, response: undefined });

    await expect(
      authService.login({ email: 'alice@example.com', password: 'motdepasse123' }),
    ).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      message: 'Impossible de contacter le serveur',
    });
  });
});
