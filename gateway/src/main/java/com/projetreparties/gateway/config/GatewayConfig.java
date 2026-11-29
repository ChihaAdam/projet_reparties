package com.projetreparties.gateway.config;

public final class GatewayConfig {
    private final int port;
    private final String authHost;
    private final int authPort;
    private final String modelCorbaUrl;
    private final String corsAllowedOrigin;
    private final long refreshCookieMaxAgeSeconds;
    private final boolean refreshCookieSecure;

    public GatewayConfig() {
        this(parsePort(read("GATEWAY_PORT", "8080"), "GATEWAY_PORT"),
                read("AUTH_RMI_HOST", "localhost"),
                parsePort(read("AUTH_RMI_PORT", "1099"), "AUTH_RMI_PORT"),
                read("MODEL_CORBA_URL", "corbaloc:iiop:localhost:2809/ModelService"),
                read("CORS_ALLOWED_ORIGIN", "http://localhost:5173"),
                parseLong(read("REFRESH_TOKEN_EXPIRATION_SECONDS", "604800"), "REFRESH_TOKEN_EXPIRATION_SECONDS"),
                parseBoolean(read("REFRESH_COOKIE_SECURE", "false"), "REFRESH_COOKIE_SECURE"));
    }

    public GatewayConfig(String port, String authHost, String authPort, String modelCorbaUrl, String corsAllowedOrigin) {
        this(parsePort(port, "GATEWAY_PORT"), authHost, parsePort(authPort, "AUTH_RMI_PORT"),
                modelCorbaUrl, corsAllowedOrigin, 604800L, false);
    }

    public GatewayConfig(int port, String authHost, int authPort, String modelCorbaUrl, String corsAllowedOrigin) {
        this(port, authHost, authPort, modelCorbaUrl, corsAllowedOrigin, 604800L, false);
    }

    public GatewayConfig(int port, String authHost, int authPort, String modelCorbaUrl,
                         String corsAllowedOrigin, long refreshCookieMaxAgeSeconds, boolean refreshCookieSecure) {
        this.port = checkPort(port, "GATEWAY_PORT");
        this.authHost = requireValue(authHost, "AUTH_RMI_HOST");
        this.authPort = checkPort(authPort, "AUTH_RMI_PORT");
        this.modelCorbaUrl = requireValue(modelCorbaUrl, "MODEL_CORBA_URL");
        this.corsAllowedOrigin = requireValue(corsAllowedOrigin, "CORS_ALLOWED_ORIGIN");
        if (refreshCookieMaxAgeSeconds <= 0) {
            throw new IllegalArgumentException("REFRESH_TOKEN_EXPIRATION_SECONDS doit être positif");
        }
        this.refreshCookieMaxAgeSeconds = refreshCookieMaxAgeSeconds;
        this.refreshCookieSecure = refreshCookieSecure;
    }

    public int getPort() {
        return port;
    }

    public String getAuthHost() {
        return authHost;
    }

    public int getAuthPort() {
        return authPort;
    }

    public String getModelCorbaUrl() {
        return modelCorbaUrl;
    }

    public String getCorsAllowedOrigin() {
        return corsAllowedOrigin;
    }

    public long getRefreshCookieMaxAgeSeconds() {
        return refreshCookieMaxAgeSeconds;
    }

    public boolean isRefreshCookieSecure() {
        return refreshCookieSecure;
    }

    private static String read(String name, String defaultValue) {
        String value = System.getProperty(name, System.getenv(name));
        return value == null || value.trim().isEmpty() ? defaultValue : value.trim();
    }

    private static boolean parseBoolean(String value, String name) {
        if ("true".equalsIgnoreCase(value) || "false".equalsIgnoreCase(value)) {
            return Boolean.parseBoolean(value);
        }
        throw new IllegalArgumentException(name + " doit être true ou false");
    }

    private static long parseLong(String value, String name) {
        try {
            return Long.parseLong(value);
        } catch (RuntimeException exception) {
            throw new IllegalArgumentException(name + " doit être un entier valide", exception);
        }
    }

    private static int parsePort(String value, String name) {
        try {
            return Integer.parseInt(value);
        } catch (RuntimeException exception) {
            throw new IllegalArgumentException(name + " doit être un port valide", exception);
        }
    }

    private static int checkPort(int value, String name) {
        if (value < 1 || value > 65535) {
            throw new IllegalArgumentException(name + " doit être compris entre 1 et 65535");
        }
        return value;
    }

    private static String requireValue(String value, String name) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(name + " est obligatoire");
        }
        return value.trim();
    }
}
