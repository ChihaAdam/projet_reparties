package com.projetreparties.auth.api;

public class AuthException extends Exception {
    private static final long serialVersionUID = 1L;

    private final String code;

    public AuthException(String code, String message) {
        super(message);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}
