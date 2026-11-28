import axios from 'axios';
import { clearSession, readSession, UNAUTHORIZED_EVENT } from '../auth/session';
import { API_BASE_URL } from '../config';

const TOKEN_ERROR_CODES = ['INVALID_TOKEN', 'TOKEN_EXPIRED'];

export function shouldClearSession(status: number | undefined, code: string | undefined): boolean {
  return status === 401 && code !== undefined && TOKEN_ERROR_CODES.includes(code);
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const session = readSession();

  if (session) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const payload = error.response.data as { error?: { code?: string } } | undefined;
      if (shouldClearSession(error.response.status, payload?.error?.code)) {
        clearSession();
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
      }
    }

    return Promise.reject(error);
  },
);
