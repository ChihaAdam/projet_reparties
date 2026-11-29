package com.projetreparties.auth.security;

import com.projetreparties.auth.api.AuthException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class TokenServiceTest {
    private static final String SECRET = "secret-de-test-long-de-plus-de-32-octets";
    private static final String OTHER_SECRET = "autre-secret-de-test-long-de-plus-de-32-octets";

    private final TokenService service = new TokenService(SECRET, 3600);

    @Test
    void issuedTokenCarriesUserId() throws AuthException {
        String token = service.issue(42L);

        assertEquals(42L, service.verify(token));
    }

    @Test
    void tokenSignedWithAnotherSecretIsRejected() {
        String token = new TokenService(OTHER_SECRET, 3600).issue(42L);

        AuthException error = assertThrows(AuthException.class, () -> service.verify(token));

        assertEquals("INVALID_TOKEN", error.getCode());
    }

    @Test
    void expiredTokenIsRejected() {
        Key key = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
        long now = System.currentTimeMillis();
        String token = Jwts.builder()
                .setSubject("42")
                .claim("type", "access")
                .setIssuedAt(new Date(now - 60000L))
                .setExpiration(new Date(now - 1000L))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();

        AuthException error = assertThrows(AuthException.class, () -> service.verify(token));

        assertEquals("TOKEN_EXPIRED", error.getCode());
    }

    @Test
    void refreshTokenCarriesIdentityAndIsNotAnAccessToken() throws AuthException {
        String refreshToken = service.issueRefreshToken(42L, "alice");

        assertEquals(42L, service.verifyRefreshToken(refreshToken));
        assertEquals("alice", service.verifyRefreshIdentity(refreshToken).getUsername());
        assertEquals("INVALID_TOKEN", assertThrows(AuthException.class,
                () -> service.verifyAccessToken(refreshToken)).getCode());
        assertEquals("INVALID_TOKEN", assertThrows(AuthException.class,
                () -> service.verifyRefreshToken(service.issueAccessToken(42L, "alice"))).getCode());
    }

    @Test
    void malformedTokensAreRejected() {
        assertEquals("INVALID_TOKEN", assertThrows(AuthException.class, () -> service.verify(null)).getCode());
        assertEquals("INVALID_TOKEN", assertThrows(AuthException.class, () -> service.verify("")).getCode());
        assertEquals("INVALID_TOKEN", assertThrows(AuthException.class, () -> service.verify("abc.def.ghi")).getCode());
    }
}
