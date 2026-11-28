package com.projetreparties.auth.security;

import org.mindrot.jbcrypt.BCrypt;

public final class PasswordHasher {
    private final int rounds;

    public PasswordHasher(int rounds) {
        if (rounds < 4 || rounds > 31) {
            throw new IllegalArgumentException("BCRYPT_ROUNDS doit être compris entre 4 et 31");
        }
        this.rounds = rounds;
    }

    public String hash(String password) {
        return BCrypt.hashpw(password, BCrypt.gensalt(rounds));
    }

    public boolean matches(String password, String hash) {
        if (password == null || hash == null) {
            return false;
        }
        try {
            return BCrypt.checkpw(password, hash);
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}
