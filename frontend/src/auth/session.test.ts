import { beforeEach, describe, expect, it } from 'vitest';
import { clearSession, isSession, readSession, saveSession } from './session';

describe('session', () => {
  beforeEach(() => {
    clearSession();
    window.localStorage.clear();
  });

  it('renvoie null lorsqu aucune session est en memoire', () => {
    expect(readSession()).toBeNull();
  });

  it('lit une session valide en memoire', () => {
    const session = { accessToken: 'token', userId: 1, username: 'alice' };
    saveSession(session);

    expect(readSession()).toEqual(session);
  });

  it('n utilise pas le localStorage pour persister la session', () => {
    saveSession({ accessToken: 'token', userId: 1, username: 'alice' });

    expect(window.localStorage.getItem('bavard-session')).toBeNull();
  });

  it('valide la forme de session', () => {
    expect(isSession({ accessToken: 'token', userId: 1, username: 'alice' })).toBe(true);
    expect(isSession({ token: 'token', userId: 1, username: 'alice' })).toBe(false);
  });

  it('efface une session existante', () => {
    saveSession({ accessToken: 'token', userId: 1, username: 'alice' });

    clearSession();

    expect(readSession()).toBeNull();
  });
});
