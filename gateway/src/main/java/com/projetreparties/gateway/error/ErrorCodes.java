package com.projetreparties.gateway.error;

public final class ErrorCodes {
    public static final String VALIDATION_ERROR = "VALIDATION_ERROR";
    public static final String INVALID_CREDENTIALS = "INVALID_CREDENTIALS";
    public static final String INVALID_TOKEN = "INVALID_TOKEN";
    public static final String TOKEN_EXPIRED = "TOKEN_EXPIRED";
    public static final String EMAIL_ALREADY_EXISTS = "EMAIL_ALREADY_EXISTS";
    public static final String FORBIDDEN = "FORBIDDEN";
    public static final String CHAT_NOT_FOUND = "CHAT_NOT_FOUND";
    public static final String LLM_ERROR = "LLM_ERROR";
    public static final String INTERNAL_ERROR = "INTERNAL_ERROR";

    private ErrorCodes() {
    }

    public static ApiException auth(String code, String message) {
        if (VALIDATION_ERROR.equals(code)) {
            return new ApiException(400, code, messageOrDefault(message, "Données invalides"));
        }
        if (INVALID_CREDENTIALS.equals(code)) {
            return new ApiException(401, code, messageOrDefault(message, "Email ou mot de passe incorrect"));
        }
        if (INVALID_TOKEN.equals(code)) {
            return new ApiException(401, code, messageOrDefault(message, "Token invalide"));
        }
        if (TOKEN_EXPIRED.equals(code)) {
            return new ApiException(401, code, messageOrDefault(message, "Token expiré"));
        }
        if (EMAIL_ALREADY_EXISTS.equals(code)) {
            return new ApiException(409, code, messageOrDefault(message, "Cet email est déjà utilisé"));
        }
        return ApiException.internal("Erreur interne du service d'authentification");
    }

    public static ApiException model(String code, String message) {
        if (VALIDATION_ERROR.equals(code)) {
            return new ApiException(400, code, messageOrDefault(message, "Données invalides"));
        }
        if (FORBIDDEN.equals(code)) {
            return new ApiException(403, code, messageOrDefault(message, "Accès refusé à ce chat"));
        }
        if (CHAT_NOT_FOUND.equals(code)) {
            return new ApiException(404, code, messageOrDefault(message, "Chat introuvable"));
        }
        if (LLM_ERROR.equals(code)) {
            return new ApiException(502, code, messageOrDefault(message, "Le modèle n'a pas répondu"));
        }
        return ApiException.internal("Erreur interne du service de chat");
    }

    private static String messageOrDefault(String message, String defaultValue) {
        return message == null || message.trim().isEmpty() ? defaultValue : message;
    }
}
