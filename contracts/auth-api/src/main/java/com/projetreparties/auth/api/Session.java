package com.projetreparties.auth.api;

import java.io.Serializable;

public final class Session implements Serializable {
    private static final long serialVersionUID = 2L;

    private final String accessToken;
    private final String refreshToken;
    private final long userId;
    private final String username;

    public Session(String accessToken, String refreshToken, long userId, String username) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.userId = userId;
        this.username = username;
    }

    public Session(String accessToken, long userId, String username) {
        this(accessToken, null, userId, username);
    }

    public String getAccessToken() {
        return accessToken;
    }

    public String getRefreshToken() {
        return refreshToken;
    }

    public long getUserId() {
        return userId;
    }

    public String getUsername() {
        return username;
    }
}
