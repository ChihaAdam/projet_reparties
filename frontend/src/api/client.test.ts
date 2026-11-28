import { describe, expect, it } from 'vitest';
import { shouldClearSession } from './client';

describe('shouldClearSession', () => {
  it('efface la session uniquement pour les erreurs de token', () => {
    expect(shouldClearSession(401, 'INVALID_TOKEN')).toBe(true);
    expect(shouldClearSession(401, 'TOKEN_EXPIRED')).toBe(true);
  });

  it('conserve la session lors d un echec d authentification', () => {
    expect(shouldClearSession(401, 'INVALID_CREDENTIALS')).toBe(false);
    expect(shouldClearSession(401, undefined)).toBe(false);
  });

  it('conserve la session pour les autres statuts', () => {
    expect(shouldClearSession(400, 'VALIDATION_ERROR')).toBe(false);
    expect(shouldClearSession(500, 'INTERNAL_ERROR')).toBe(false);
  });
});
