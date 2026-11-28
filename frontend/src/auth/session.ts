export type Session = {
  token: string;
  userId: number;
  username: string;
};

const STORAGE_KEY = 'chat-llm-session';
export const UNAUTHORIZED_EVENT = 'auth:unauthorized';

export function readSession(): Session | null {
  const rawSession = window.localStorage.getItem(STORAGE_KEY);

  if (!rawSession) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(rawSession);

    if (isSession(parsed)) {
      return parsed;
    }
  } catch {
    clearSession();
    return null;
  }

  clearSession();
  return null;
}

export function saveSession(session: Session): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}

function isSession(value: unknown): value is Session {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<Session>;

  return (
    typeof candidate.token === 'string' &&
    candidate.token.length > 0 &&
    typeof candidate.userId === 'number' &&
    Number.isFinite(candidate.userId) &&
    typeof candidate.username === 'string'
  );
}
