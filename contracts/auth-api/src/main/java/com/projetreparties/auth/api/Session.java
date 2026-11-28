package com.projetreparties.auth.api;

import java.io.Serializable;

public final class Session implements Serializable {
    private static final long serialVersionUID = 1L;

    private final String token;
    private final long userId;
    private final String username;

    public Session(String token, long userId, String username) {
        this.token = token;
        this.userId = userId;
        this.username = username;
    }

    public String getToken() {
        return token;
    }

    public long getUserId() {
        return userId;
    }

    public String getUsername() {
        return username;
    }
}
