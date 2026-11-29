package com.projetreparties.auth.security;

import com.projetreparties.auth.api.AuthException;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;

public final class TokenService {
    private static final String ACCESS_TYPE = "access";
    private static final String REFRESH_TYPE = "refresh";
    private static final String TYPE_CLAIM = "type";
    private static final String USERNAME_CLAIM = "username";

    private final Key signingKey;
    private final long accessExpirationSeconds;
    private final long refreshExpirationSeconds;

    public TokenService(String secret, long accessExpirationSeconds, long refreshExpirationSeconds) {
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalArgumentException("Le secret JWT doit contenir au moins 32 octets");
        }
        if (accessExpirationSeconds <= 0 || refreshExpirationSeconds <= 0) {
            throw new IllegalArgumentException("Les durées d'expiration doivent être positives");
        }
        this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessExpirationSeconds = accessExpirationSeconds;
        this.refreshExpirationSeconds = refreshExpirationSeconds;
    }

    public TokenService(String secret, long accessExpirationSeconds) {
        this(secret, accessExpirationSeconds, 604800L);
    }

    public String issue(long userId) {
        return issueAccessToken(userId, "");
    }

    public String issueAccessToken(long userId, String username) {
        return issue(userId, username, accessExpirationSeconds, ACCESS_TYPE);
    }

    public String issueRefreshToken(long userId, String username) {
        return issue(userId, username, refreshExpirationSeconds, REFRESH_TYPE);
    }

    public long verify(String token) throws AuthException {
        return verifyAccessToken(token);
    }

    public long verifyAccessToken(String token) throws AuthException {
        return parse(token, ACCESS_TYPE).getUserId();
    }

    public long verifyRefreshToken(String token) throws AuthException {
        return parse(token, REFRESH_TYPE).getUserId();
    }

    public Identity verifyRefreshIdentity(String token) throws AuthException {
        return parse(token, REFRESH_TYPE);
    }

    private String issue(long userId, String username, long expirationSeconds, String type) {
        Date issuedAt = new Date();
        Date expiresAt = new Date(issuedAt.getTime() + expirationSeconds * 1000L);
        return Jwts.builder()
                .setSubject(Long.toString(userId))
                .claim(TYPE_CLAIM, type)
                .claim(USERNAME_CLAIM, username == null ? "" : username)
                .setIssuedAt(issuedAt)
                .setExpiration(expiresAt)
                .signWith(signingKey, SignatureAlgorithm.HS256)
                .compact();
    }

    private Identity parse(String token, String expectedType) throws AuthException {
        if (token == null || token.trim().isEmpty()) {
            throw new AuthException("INVALID_TOKEN", "Token invalide");
        }
        try {
            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(signingKey)
                    .build()
                    .parseClaimsJws(token.trim())
                    .getBody();
            if (!expectedType.equals(claims.get(TYPE_CLAIM, String.class))) {
                throw new AuthException("INVALID_TOKEN", "Token invalide");
            }
            String username = claims.get(USERNAME_CLAIM, String.class);
            return new Identity(Long.parseLong(claims.getSubject()), username == null ? "" : username);
        } catch (ExpiredJwtException e) {
            throw new AuthException("TOKEN_EXPIRED", "Token expiré");
        } catch (JwtException | IllegalArgumentException e) {
            throw new AuthException("INVALID_TOKEN", "Token invalide");
        }
    }

    public static final class Identity {
        private final long userId;
        private final String username;

        private Identity(long userId, String username) {
            this.userId = userId;
            this.username = username;
        }

        public long getUserId() {
            return userId;
        }

        public String getUsername() {
            return username;
        }
    }
}
