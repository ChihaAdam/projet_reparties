package com.projetreparties.auth.repository;

public final class DuplicateUserException extends Exception {
    private static final long serialVersionUID = 1L;

    private final String field;

    public DuplicateUserException(String field) {
        super("Utilisateur déjà existant : " + field);
        this.field = field;
    }

    public String getField() {
        return field;
    }
}
