package com.projetreparties.auth.repository;

public final class StoredUser {
    private final long id;
    private final String username;
    private final String email;
    private final String passwordHash;

    public StoredUser(long id, String username, String email, String passwordHash) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.passwordHash = passwordHash;
    }

    public long getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }
}
