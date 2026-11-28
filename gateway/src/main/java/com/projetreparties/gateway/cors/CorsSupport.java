package com.projetreparties.gateway.cors;

final class CorsSupport {
    private CorsSupport() {
    }

    static boolean isAllowed(String allowedOrigin, String origin) {
        return origin != null && ("*".equals(allowedOrigin) || allowedOrigin.equals(origin));
    }

    static String headerValue(String allowedOrigin) {
        return "*".equals(allowedOrigin) ? "*" : allowedOrigin;
    }
}
