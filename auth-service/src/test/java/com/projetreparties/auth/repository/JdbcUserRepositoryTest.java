package com.projetreparties.auth.repository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JdbcUserRepositoryTest {
    private JdbcUserRepository repository;

    @BeforeEach
    void setUp() throws SQLException {
        String url = "jdbc:h2:mem:auth_" + System.nanoTime() + ";MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1";
        try (Connection connection = DriverManager.getConnection(url, "sa", "");
             Statement statement = connection.createStatement()) {
            statement.execute("CREATE TABLE \"user\" (id BIGSERIAL PRIMARY KEY, username VARCHAR(50) NOT NULL UNIQUE, "
                    + "password VARCHAR(255) NOT NULL, email VARCHAR(255) NOT NULL UNIQUE)");
        }
        repository = new JdbcUserRepository(() -> DriverManager.getConnection(url, "sa", ""));
    }

    @Test
    void insertStoresUserAndFindsItByEmail() throws Exception {
        long id = repository.insert("alice", "alice@example.com", "hash");

        StoredUser user = repository.findByEmail("alice@example.com").orElseThrow(AssertionError::new);

        assertEquals(id, user.getId());
        assertEquals("alice", user.getUsername());
        assertEquals("hash", user.getPasswordHash());
        assertTrue(repository.existsByUsername("alice"));
        assertFalse(repository.existsByUsername("bob"));
    }

    @Test
    void duplicateEmailIsReported() throws Exception {
        repository.insert("alice", "alice@example.com", "hash");

        DuplicateUserException error = assertThrows(DuplicateUserException.class,
                () -> repository.insert("bob", "alice@example.com", "hash"));

        assertEquals("email", error.getField());
    }

    @Test
    void unknownEmailReturnsEmpty() throws Exception {
        assertFalse(repository.findByEmail("nobody@example.com").isPresent());
    }
}
