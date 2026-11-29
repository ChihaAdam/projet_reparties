package com.projetreparties.gateway;

import com.projetreparties.auth.api.Session;
import com.projetreparties.gateway.clients.AuthClient;
import com.projetreparties.gateway.error.ApiException;
import com.projetreparties.gateway.error.ErrorCodes;

final class FakeAuthClient implements AuthClient {
    private final Session session = new Session("signed-access-token", "signed-refresh-token", 7L, "alice");

    @Override
    public Session register(String username, String email, String password) {
        return session;
    }

    @Override
    public Session login(String email, String password) {
        return session;
    }

    @Override
    public Session refresh(String refreshToken) {
        if ("signed-refresh-token".equals(refreshToken) || "valid-refresh".equals(refreshToken)) {
            return new Session("new-access-token", refreshToken, 7L, "alice");
        }
        if ("expired-refresh".equals(refreshToken)) {
            throw new ApiException(401, ErrorCodes.TOKEN_EXPIRED, "Token expiré");
        }
        throw new ApiException(401, ErrorCodes.INVALID_TOKEN, "Token invalide");
    }

    @Override
    public long verifyToken(String token) {
        if ("valid-token".equals(token) || "signed-access-token".equals(token) || "new-access-token".equals(token)) {
            return 7L;
        }
        if ("expired-token".equals(token)) {
            throw new ApiException(401, ErrorCodes.TOKEN_EXPIRED, "Token expiré");
        }
        throw new ApiException(401, ErrorCodes.INVALID_TOKEN, "Token invalide");
    }
}
