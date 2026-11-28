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
    private final Key signingKey;
    private final long expirationSeconds;

    public TokenService(String secret, long expirationSeconds) {
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalArgumentException("Le secret JWT doit contenir au moins 32 octets");
        }
        if (expirationSeconds <= 0) {
            throw new IllegalArgumentException("La durée d'expiration doit être positive");
        }
        this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationSeconds = expirationSeconds;
    }

    public String issue(long userId) {
        Date issuedAt = new Date();
        Date expiresAt = new Date(issuedAt.getTime() + expirationSeconds * 1000L);
        return Jwts.builder()
                .setSubject(Long.toString(userId))
                .setIssuedAt(issuedAt)
                .setExpiration(expiresAt)
                .signWith(signingKey, SignatureAlgorithm.HS256)
                .compact();
    }

    public long verify(String token) throws AuthException {
        if (token == null || token.trim().isEmpty()) {
            throw new AuthException("INVALID_TOKEN", "Token invalide");
        }
        try {
            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(signingKey)
                    .build()
                    .parseClaimsJws(token.trim())
                    .getBody();
            return Long.parseLong(claims.getSubject());
        } catch (ExpiredJwtException e) {
            throw new AuthException("TOKEN_EXPIRED", "Token expiré");
        } catch (JwtException | IllegalArgumentException e) {
            throw new AuthException("INVALID_TOKEN", "Token invalide");
        }
    }
}
