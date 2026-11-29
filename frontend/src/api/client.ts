import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { clearSession, readSession, saveSession, UNAUTHORIZED_EVENT, isSession, type Session } from '../auth/session';
import { API_BASE_URL } from '../config';

type RetriableRequest = InternalAxiosRequestConfig & { _retry?: boolean };
type ErrorPayload = { error?: { code?: string } };

let refreshPromise: Promise<Session> | null = null;

export function shouldClearSession(status: number | undefined, code: string | undefined): boolean {
  return status === 401 && code !== undefined && ['INVALID_TOKEN', 'TOKEN_EXPIRED'].includes(code);
}

function isAuthEndpoint(url: string | undefined): boolean {
  return typeof url === 'string' && url.includes('/api/auth/');
}

function notifyUnauthorized(): void {
  clearSession();
  window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

async function refreshAccessToken(): Promise<Session> {
  if (!refreshPromise) {
    refreshPromise = apiClient
      .post<Session>('/api/auth/refresh')
      .then((response) => {
        if (!isSession(response.data)) {
          throw new Error('Invalid refresh response');
        }
        saveSession(response.data);
        return response.data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

apiClient.interceptors.request.use((config) => {
  const session = readSession();

  if (session) {
    config.headers.Authorization = `Bearer ${session.accessToken}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError<ErrorPayload>(error)) {
      return Promise.reject(error);
    }

    const status = error.response?.status;
    const request = error.config as RetriableRequest | undefined;

    if (status !== 401 || !request) {
      return Promise.reject(error);
    }

    if (isAuthEndpoint(request.url) && !request.url?.includes('/api/auth/refresh')) {
      return Promise.reject(error);
    }

    if (request.url?.includes('/api/auth/refresh')) {
      notifyUnauthorized();
      return Promise.reject(error);
    }

    if (request._retry) {
      notifyUnauthorized();
      return Promise.reject(error);
    }

    request._retry = true;
    try {
      const session = await refreshAccessToken();
      request.headers.Authorization = `Bearer ${session.accessToken}`;
      return apiClient(request);
    } catch (refreshError) {
      const refreshAxiosError = refreshError as AxiosError<ErrorPayload>;
      const refreshStatus = refreshAxiosError.response?.status;
      const refreshCode = refreshAxiosError.response?.data?.error?.code;
      if (shouldClearSession(refreshStatus, refreshCode) || refreshStatus === 401) {
        notifyUnauthorized();
      }
      return Promise.reject(refreshError);
    }
  },
);
