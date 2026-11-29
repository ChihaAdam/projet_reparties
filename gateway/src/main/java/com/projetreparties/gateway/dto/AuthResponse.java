package com.projetreparties.gateway.dto;

public final class AuthResponse {
    private final String accessToken;
    private final long userId;
    private final String username;

    public AuthResponse(String accessToken, long userId, String username) {
        this.accessToken = accessToken;
        this.userId = userId;
        this.username = username;
    }

    public String getAccessToken() {
        return accessToken;
    }

    public long getUserId() {
        return userId;
    }

    public String getUsername() {
        return username;
    }
}
