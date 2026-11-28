package com.projetreparties.auth;

import com.projetreparties.auth.api.AuthException;

import java.util.Locale;
import java.util.regex.Pattern;

final class Validation {
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");

    private Validation() {
    }

    static String username(String username) throws AuthException {
        if (username == null) {
            throw new AuthException("VALIDATION_ERROR", "Nom d'utilisateur requis");
        }
        String normalized = username.trim();
        if (normalized.length() < 3 || normalized.length() > 50) {
            throw new AuthException("VALIDATION_ERROR", "Le nom d'utilisateur doit contenir entre 3 et 50 caractères");
        }
        return normalized;
    }

    static String email(String email) throws AuthException {
        if (email == null || !EMAIL_PATTERN.matcher(email.trim()).matches()) {
            throw new AuthException("VALIDATION_ERROR", "Email invalide");
        }
        return email.trim().toLowerCase(Locale.ROOT);
    }

    static void registrationPassword(String password) throws AuthException {
        if (password == null || password.length() < 8) {
            throw new AuthException("VALIDATION_ERROR", "Le mot de passe doit contenir au moins 8 caractères");
        }
    }

    static String loginPassword(String password) throws AuthException {
        if (password == null || password.isEmpty()) {
            throw new AuthException("VALIDATION_ERROR", "Mot de passe requis");
        }
        return password;
    }
}
