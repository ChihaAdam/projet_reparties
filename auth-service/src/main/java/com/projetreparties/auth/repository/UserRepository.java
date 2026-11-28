package com.projetreparties.auth.repository;

import java.sql.SQLException;
import java.util.Optional;

public interface UserRepository {
    Optional<StoredUser> findByEmail(String email) throws SQLException;

    boolean existsByUsername(String username) throws SQLException;

    long insert(String username, String email, String passwordHash) throws SQLException, DuplicateUserException;
}
