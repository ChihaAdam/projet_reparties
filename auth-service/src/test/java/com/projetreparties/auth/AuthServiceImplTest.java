package com.projetreparties.auth;

import com.projetreparties.auth.api.AuthException;
import com.projetreparties.auth.api.Session;
import com.projetreparties.auth.security.PasswordHasher;
import com.projetreparties.auth.security.TokenService;
import com.projetreparties.auth.support.InMemoryUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

class AuthServiceImplTest {
    private static final String SECRET = "secret-de-test-long-de-plus-de-32-octets";

    private AuthServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new AuthServiceImpl(
                new InMemoryUserRepository(),
                new PasswordHasher(4),
                new TokenService(SECRET, 3600)
        );
    }

    @Test
    void registerReturnsSessionWithVerifiableToken() throws Exception {
        Session session = service.register("alice", "Alice@Example.com", "password123");

        assertEquals(1L, session.getUserId());
        assertEquals("alice", session.getUsername());
        assertFalse(session.getAccessToken().isEmpty());
        assertFalse(session.getRefreshToken().isEmpty());
        assertEquals(session.getUserId(), service.verifyToken(session.getAccessToken()));
        assertEquals(session.getUserId(), service.refresh(session.getRefreshToken()).getUserId());
    }

    @Test
    void loginIsCaseInsensitiveOnEmail() throws Exception {
        service.register("alice", "alice@example.com", "password123");

        Session session = service.login("ALICE@EXAMPLE.COM", "password123");

        assertEquals(1L, session.getUserId());
        assertEquals("alice", session.getUsername());
    }

    @Test
    void duplicateEmailIsRejected() throws Exception {
        service.register("alice", "alice@example.com", "password123");

        AuthException error = assertThrows(AuthException.class,
                () -> service.register("bob", "alice@example.com", "password123"));

        assertEquals("EMAIL_ALREADY_EXISTS", error.getCode());
    }

    @Test
    void duplicateUsernameIsRejected() throws Exception {
        service.register("alice", "alice@example.com", "password123");

        AuthException error = assertThrows(AuthException.class,
                () -> service.register("alice", "other@example.com", "password123"));

        assertEquals("VALIDATION_ERROR", error.getCode());
    }

    @Test
    void registrationInputsAreValidated() {
        assertEquals("VALIDATION_ERROR", assertThrows(AuthException.class,
                () -> service.register("ab", "alice@example.com", "password123")).getCode());
        assertEquals("VALIDATION_ERROR", assertThrows(AuthException.class,
                () -> service.register("alice", "not-an-email", "password123")).getCode());
        assertEquals("VALIDATION_ERROR", assertThrows(AuthException.class,
                () -> service.register("alice", "alice@example.com", "short")).getCode());
    }

    @Test
    void invalidCredentialsAreRejected() throws Exception {
        service.register("alice", "alice@example.com", "password123");

        AuthException unknownEmail = assertThrows(AuthException.class,
                () -> service.login("nobody@example.com", "password123"));
        AuthException wrongPassword = assertThrows(AuthException.class,
                () -> service.login("alice@example.com", "wrongpassword"));

        assertEquals("INVALID_CREDENTIALS", unknownEmail.getCode());
        assertEquals("INVALID_CREDENTIALS", wrongPassword.getCode());
        assertEquals(unknownEmail.getMessage(), wrongPassword.getMessage());
    }

    @Test
    void refreshIssuesNewAccessToken() throws Exception {
        Session registered = service.register("alice", "alice@example.com", "password123");

        Session refreshed = service.refresh(registered.getRefreshToken());

        assertEquals(registered.getUserId(), refreshed.getUserId());
        assertEquals("alice", refreshed.getUsername());
        assertEquals(registered.getUserId(), service.verifyToken(refreshed.getAccessToken()));
        assertEquals(registered.getRefreshToken(), refreshed.getRefreshToken());
    }

    @Test
    void accessTokenCannotBeUsedAsRefreshToken() throws Exception {
        Session registered = service.register("alice", "alice@example.com", "password123");

        AuthException error = assertThrows(AuthException.class,
                () -> service.refresh(registered.getAccessToken()));

        assertEquals("INVALID_TOKEN", error.getCode());
    }

    @Test
    void invalidTokenIsRejected() {
        AuthException error = assertThrows(AuthException.class, () -> service.verifyToken("not-a-jwt"));

        assertEquals("INVALID_TOKEN", error.getCode());
    }
}
