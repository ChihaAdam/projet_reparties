package com.projetreparties.auth.support;

import com.projetreparties.auth.repository.DuplicateUserException;
import com.projetreparties.auth.repository.StoredUser;
import com.projetreparties.auth.repository.UserRepository;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

public final class InMemoryUserRepository implements UserRepository {
    private final Map<String, StoredUser> byEmail = new HashMap<>();
    private final Set<String> usernames = new HashSet<>();
    private long nextId = 1;

    @Override
    public Optional<StoredUser> findByEmail(String email) {
        return Optional.ofNullable(byEmail.get(email));
    }

    @Override
    public boolean existsByUsername(String username) {
        return usernames.contains(username);
    }

    @Override
    public long insert(String username, String email, String passwordHash) throws DuplicateUserException {
        if (byEmail.containsKey(email)) {
            throw new DuplicateUserException("email");
        }
        if (usernames.contains(username)) {
            throw new DuplicateUserException("username");
        }
        long id = nextId++;
        byEmail.put(email, new StoredUser(id, username, email, passwordHash));
        usernames.add(username);
        return id;
    }
}
