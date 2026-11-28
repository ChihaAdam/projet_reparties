import axios from 'axios';

export class ApiError extends Error {
  readonly code: string;
  readonly status: number | undefined;

  constructor(code: string, message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

type ErrorPayload = {
  error?: {
    code?: string;
    message?: string;
  };
};

const fallbackMessages: Record<string, string> = {
  VALIDATION_ERROR: 'Vérifiez les champs saisis',
  INVALID_CREDENTIALS: 'Email ou mot de passe incorrect',
  INVALID_TOKEN: 'Token invalide, reconnectez-vous',
  TOKEN_EXPIRED: 'Session expirée, reconnectez-vous',
  EMAIL_ALREADY_EXISTS: 'Cette adresse email est déjà inscrite',
  FORBIDDEN: 'Accès refusé à ce chat',
  CHAT_NOT_FOUND: 'Chat introuvable',
  LLM_ERROR: "Le modèle n'a pas répondu",
  INTERNAL_ERROR: 'Une erreur est survenue, réessayez',
};

export function toApiError(error: unknown): ApiError {
  if (!axios.isAxiosError<ErrorPayload>(error)) {
    return new ApiError('INTERNAL_ERROR', 'Une erreur est survenue');
  }

  if (!error.response) {
    return new ApiError('NETWORK_ERROR', 'Impossible de contacter le serveur');
  }

  const code = error.response.data?.error?.code ?? 'INTERNAL_ERROR';
  const message =
    error.response.data?.error?.message ?? fallbackMessages[code] ?? 'Une erreur est survenue';

  return new ApiError(code, message, error.response.status);
}
