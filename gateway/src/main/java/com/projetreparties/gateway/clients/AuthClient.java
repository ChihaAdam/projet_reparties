package com.projetreparties.gateway.clients;

import com.projetreparties.auth.api.Session;

public interface AuthClient {
    Session register(String username, String email, String password);

    Session login(String email, String password);

    Session refresh(String refreshToken);

    long verifyToken(String token);
}
