package com.projetreparties.auth.repository;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.Locale;
import java.util.Optional;

public final class JdbcUserRepository implements UserRepository {
    private final ConnectionProvider connections;

    public JdbcUserRepository(ConnectionProvider connections) {
        this.connections = connections;
    }

    @Override
    public Optional<StoredUser> findByEmail(String email) throws SQLException {
        try (Connection connection = connections.get();
             PreparedStatement statement = connection.prepareStatement(
                     "SELECT id, username, email, password FROM \"user\" WHERE email = ?")) {
            statement.setString(1, email);
            try (ResultSet resultSet = statement.executeQuery()) {
                if (!resultSet.next()) {
                    return Optional.empty();
                }
                return Optional.of(new StoredUser(
                        resultSet.getLong("id"),
                        resultSet.getString("username"),
                        resultSet.getString("email"),
                        resultSet.getString("password")
                ));
            }
        }
    }

    @Override
    public boolean existsByUsername(String username) throws SQLException {
        try (Connection connection = connections.get();
             PreparedStatement statement = connection.prepareStatement(
                     "SELECT 1 FROM \"user\" WHERE username = ?")) {
            statement.setString(1, username);
            try (ResultSet resultSet = statement.executeQuery()) {
                return resultSet.next();
            }
        }
    }

    @Override
    public long insert(String username, String email, String passwordHash) throws SQLException, DuplicateUserException {
        if (findByEmail(email).isPresent()) {
            throw new DuplicateUserException("email");
        }
        if (existsByUsername(username)) {
            throw new DuplicateUserException("username");
        }
        try (Connection connection = connections.get();
             PreparedStatement statement = connection.prepareStatement(
                     "INSERT INTO \"user\" (username, password, email) VALUES (?, ?, ?)",
                     Statement.RETURN_GENERATED_KEYS)) {
            statement.setString(1, username);
            statement.setString(2, passwordHash);
            statement.setString(3, email);
            if (statement.executeUpdate() != 1) {
                throw new SQLException("Insertion de l'utilisateur échouée");
            }
            try (ResultSet keys = statement.getGeneratedKeys()) {
                if (keys.next()) {
                    return keys.getLong(1);
                }
            }
            throw new SQLException("Identifiant de l'utilisateur non généré");
        } catch (SQLException e) {
            if ("23505".equals(e.getSQLState())) {
                throw new DuplicateUserException(detectField(e));
            }
            throw e;
        }
    }

    private String detectField(SQLException e) {
        String message = e.getMessage() == null ? "" : e.getMessage().toLowerCase(Locale.ROOT);
        if (message.contains("username")) {
            return "username";
        }
        if (message.contains("email")) {
            return "email";
        }
        return "unknown";
    }
}
