package com.projetreparties.auth.config;

import java.nio.charset.StandardCharsets;

public final class AuthConfig {
    private final String dbHost;
    private final int dbPort;
    private final String dbName;
    private final String dbUser;
    private final String dbPassword;
    private final String jwtSecret;
    private final long jwtExpirationSeconds;
    private final long jwtRefreshExpirationSeconds;
    private final String rmiHost;
    private final int rmiPort;
    private final int bcryptRounds;

    public AuthConfig(String dbHost, int dbPort, String dbName, String dbUser, String dbPassword,
                      String jwtSecret, long jwtExpirationSeconds, long jwtRefreshExpirationSeconds,
                      String rmiHost, int rmiPort, int bcryptRounds) {
        requireText(dbHost, "DB_HOST");
        requirePort(dbPort, "DB_PORT");
        requireText(dbName, "DB_NAME");
        requireText(dbUser, "DB_USER");
        requireText(dbPassword, "DB_PASSWORD");
        if (jwtSecret == null || jwtSecret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalArgumentException("JWT_SECRET doit contenir au moins 32 octets");
        }
        if (jwtExpirationSeconds <= 0) {
            throw new IllegalArgumentException("JWT_EXPIRATION_SECONDS doit être positif");
        }
        if (jwtRefreshExpirationSeconds <= 0) {
            throw new IllegalArgumentException("JWT_REFRESH_EXPIRATION_SECONDS doit être positif");
        }
        requireText(rmiHost, "RMI_HOST");
        requirePort(rmiPort, "RMI_PORT");
        if (bcryptRounds < 4 || bcryptRounds > 31) {
            throw new IllegalArgumentException("BCRYPT_ROUNDS doit être compris entre 4 et 31");
        }
        this.dbHost = dbHost;
        this.dbPort = dbPort;
        this.dbName = dbName;
        this.dbUser = dbUser;
        this.dbPassword = dbPassword;
        this.jwtSecret = jwtSecret;
        this.jwtExpirationSeconds = jwtExpirationSeconds;
        this.jwtRefreshExpirationSeconds = jwtRefreshExpirationSeconds;
        this.rmiHost = rmiHost;
        this.rmiPort = rmiPort;
        this.bcryptRounds = bcryptRounds;
    }

    public static AuthConfig fromEnvironment() {
        EnvLoader.load();
        return new AuthConfig(
                value("DB_HOST", "localhost"),
                Integer.parseInt(value("DB_PORT", "5432")),
                required("DB_NAME"),
                required("DB_USER"),
                required("DB_PASSWORD"),
                required("JWT_SECRET"),
                Long.parseLong(value("JWT_EXPIRATION_SECONDS", "900")),
                Long.parseLong(value("JWT_REFRESH_EXPIRATION_SECONDS", "604800")),
                value("RMI_HOST", "127.0.0.1"),
                Integer.parseInt(value("RMI_PORT", "1099")),
                Integer.parseInt(value("BCRYPT_ROUNDS", "12"))
        );
    }

    private static String value(String name, String defaultValue) {
        String configured = System.getProperty(name);
        if (configured == null || configured.trim().isEmpty()) {
            configured = System.getenv(name);
        }
        return configured == null || configured.trim().isEmpty() ? defaultValue : configured.trim();
    }

    private static String required(String name) {
        String configured = value(name, null);
        if (configured == null) {
            throw new IllegalStateException("Variable d'environnement manquante : " + name);
        }
        return configured;
    }

    private static void requireText(String value, String name) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(name + " ne peut pas être vide");
        }
    }

    private static void requirePort(int port, String name) {
        if (port < 1 || port > 65535) {
            throw new IllegalArgumentException(name + " doit être compris entre 1 et 65535");
        }
    }

    public String getDbHost() {
        return dbHost;
    }

    public int getDbPort() {
        return dbPort;
    }

    public String getDbName() {
        return dbName;
    }

    public String getDbUser() {
        return dbUser;
    }

    public String getDbPassword() {
        return dbPassword;
    }

    public String getJwtSecret() {
        return jwtSecret;
    }

    public long getJwtExpirationSeconds() {
        return jwtExpirationSeconds;
    }

    public long getJwtRefreshExpirationSeconds() {
        return jwtRefreshExpirationSeconds;
    }

    public String getRmiHost() {
        return rmiHost;
    }

    public int getRmiPort() {
        return rmiPort;
    }

    public int getBcryptRounds() {
        return bcryptRounds;
    }
}
