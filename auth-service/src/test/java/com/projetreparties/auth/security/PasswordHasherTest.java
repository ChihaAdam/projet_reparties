package com.projetreparties.auth.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PasswordHasherTest {
    private final PasswordHasher hasher = new PasswordHasher(4);

    @Test
    void hashMatchesOriginalPassword() {
        String hash = hasher.hash("password123");

        assertNotEquals("password123", hash);
        assertTrue(hasher.matches("password123", hash));
        assertFalse(hasher.matches("wrongpassword", hash));
    }

    @Test
    void invalidHashDoesNotMatch() {
        assertFalse(hasher.matches("password123", "not-a-bcrypt-hash"));
        assertFalse(hasher.matches("password123", null));
    }
}
