package com.projetreparties.gateway.auth;

import com.projetreparties.gateway.clients.AuthClient;
import com.projetreparties.gateway.error.ApiException;
import com.projetreparties.gateway.error.ApiExceptionMapper;
import com.projetreparties.gateway.error.ErrorCodes;

import javax.inject.Inject;
import javax.ws.rs.container.ContainerRequestContext;
import javax.ws.rs.container.ContainerRequestFilter;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.SecurityContext;
import javax.ws.rs.ext.Provider;
import java.security.Principal;

@Provider
@Authenticated
public class AuthFilter implements ContainerRequestFilter {
    private static final String BEARER_PREFIX = "Bearer ";
    private static final String AUTHENTICATION_SCHEME = "Bearer";

    private final AuthClient authClient;
    private final ApiExceptionMapper errorMapper;

    @Inject
    public AuthFilter(AuthClient authClient) {
        this(authClient, new ApiExceptionMapper());
    }

    public AuthFilter(AuthClient authClient, ApiExceptionMapper errorMapper) {
        this.authClient = authClient;
        this.errorMapper = errorMapper;
    }

    @Override
    public void filter(ContainerRequestContext requestContext) {
        String token = bearerToken(requestContext.getHeaderString(HttpHeaders.AUTHORIZATION));
        if (token == null) {
            abort(requestContext, new ApiException(401, ErrorCodes.INVALID_TOKEN, "Token manquant ou invalide"));
            return;
        }
        try {
            long userId = authClient.verifyToken(token);
            requestContext.setSecurityContext(new UserSecurityContext(userId));
        } catch (ApiException exception) {
            abort(requestContext, exception);
        }
    }

    private String bearerToken(String header) {
        if (header == null || !header.startsWith(BEARER_PREFIX)) {
            return null;
        }
        String token = header.substring(BEARER_PREFIX.length()).trim();
        return token.isEmpty() ? null : token;
    }

    private void abort(ContainerRequestContext requestContext, ApiException exception) {
        requestContext.abortWith(errorMapper.toResponse(exception));
    }

    private static final class UserSecurityContext implements SecurityContext {
        private final long userId;

        private UserSecurityContext(long userId) {
            this.userId = userId;
        }

        @Override
        public Principal getUserPrincipal() {
            return new Principal() {
                @Override
                public String getName() {
                    return Long.toString(userId);
                }
            };
        }

        @Override
        public boolean isUserInRole(String role) {
            return false;
        }

        @Override
        public boolean isSecure() {
            return false;
        }

        @Override
        public String getAuthenticationScheme() {
            return AUTHENTICATION_SCHEME;
        }
    }
}
