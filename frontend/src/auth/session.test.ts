import { beforeEach, describe, expect, it } from 'vitest';
import { clearSession, readSession, saveSession } from './session';

const storageKey = 'chat-llm-session';

describe('session', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renvoie null lorsqu aucune session est stockee', () => {
    expect(readSession()).toBeNull();
  });

  it('lit une session valide', () => {
    const session = { token: 'token', userId: 1, username: 'alice' };
    saveSession(session);

    expect(readSession()).toEqual(session);
  });

  it('supprime une session corrompue', () => {
    window.localStorage.setItem(storageKey, '{invalid');

    expect(readSession()).toBeNull();
    expect(window.localStorage.getItem(storageKey)).toBeNull();
  });

  it('supprime une session incomplette', () => {
    window.localStorage.setItem(storageKey, JSON.stringify({ token: 'token' }));

    expect(readSession()).toBeNull();
    expect(window.localStorage.getItem(storageKey)).toBeNull();
  });

  it('efface une session existante', () => {
    saveSession({ token: 'token', userId: 1, username: 'alice' });

    clearSession();

    expect(readSession()).toBeNull();
  });
});
