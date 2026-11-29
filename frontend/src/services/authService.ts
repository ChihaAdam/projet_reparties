import { apiClient } from '../api/client';
import { toApiError } from '../api/errors';
import { isSession, type Session } from '../auth/session';

export type RegisterInput = {
  username: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

async function postSession(
  path: string,
  payload?: RegisterInput | LoginInput,
): Promise<Session> {
  try {
    const response = await apiClient.post<Session>(path, payload);
    if (!isSession(response.data)) {
      throw new Error('Invalid session payload');
    }
    return response.data;
  } catch (error) {
    throw toApiError(error);
  }
}

export const authService = {
  register: (input: RegisterInput) => postSession('/api/auth/register', input),
  login: (input: LoginInput) => postSession('/api/auth/login', input),
  refresh: () => postSession('/api/auth/refresh'),
  logout: async () => {
    try {
      await apiClient.post('/api/auth/logout');
    } catch (error) {
      throw toApiError(error);
    }
  },
};
