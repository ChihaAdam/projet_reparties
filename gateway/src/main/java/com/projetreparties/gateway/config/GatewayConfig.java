package com.projetreparties.gateway.config;

public final class GatewayConfig {
    private final int port;
    private final String authHost;
    private final int authPort;
    private final String modelCorbaUrl;
    private final String corsAllowedOrigin;

    public GatewayConfig() {
        this(read("GATEWAY_PORT", "8080"),
                read("AUTH_RMI_HOST", "localhost"),
                read("AUTH_RMI_PORT", "1099"),
                read("MODEL_CORBA_URL", "corbaloc:iiop:localhost:2809/ModelService"),
                read("CORS_ALLOWED_ORIGIN", "http://localhost:5173"));
    }

    public GatewayConfig(String port, String authHost, String authPort, String modelCorbaUrl, String corsAllowedOrigin) {
        this(parsePort(port, "GATEWAY_PORT"), authHost, parsePort(authPort, "AUTH_RMI_PORT"), modelCorbaUrl, corsAllowedOrigin);
    }

    public GatewayConfig(int port, String authHost, int authPort, String modelCorbaUrl, String corsAllowedOrigin) {
        this.port = checkPort(port, "GATEWAY_PORT");
        this.authHost = requireValue(authHost, "AUTH_RMI_HOST");
        this.authPort = checkPort(authPort, "AUTH_RMI_PORT");
        this.modelCorbaUrl = requireValue(modelCorbaUrl, "MODEL_CORBA_URL");
        this.corsAllowedOrigin = requireValue(corsAllowedOrigin, "CORS_ALLOWED_ORIGIN");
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

    private static String read(String name, String defaultValue) {
        String value = System.getProperty(name, System.getenv(name));
        return value == null || value.trim().isEmpty() ? defaultValue : value.trim();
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
