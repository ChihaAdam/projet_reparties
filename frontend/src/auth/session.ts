export type Session = {
  accessToken: string;
  userId: number;
  username: string;
};

export const UNAUTHORIZED_EVENT = 'auth:unauthorized';

let currentSession: Session | null = null;

export function readSession(): Session | null {
  return currentSession;
}

export function saveSession(session: Session): void {
  currentSession = session;
}

export function clearSession(): void {
  currentSession = null;
}

export function isSession(value: unknown): value is Session {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<Session>;

  return (
    typeof candidate.accessToken === 'string' &&
    candidate.accessToken.length > 0 &&
    typeof candidate.userId === 'number' &&
    Number.isFinite(candidate.userId) &&
    typeof candidate.username === 'string'
  );
}
