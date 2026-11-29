package com.projetreparties.gateway.auth;

import com.projetreparties.gateway.config.GatewayConfig;

import javax.ws.rs.core.HttpHeaders;

public final class RefreshCookie {
    public static final String NAME = "bavard_refresh";

    private static final String PATH = "/api/auth";
    private static final String SAME_SITE = "SameSite=Strict";
    private static final String HTTP_ONLY = "HttpOnly";

    private RefreshCookie() {
    }

    public static String setHeader(String token, GatewayConfig config) {
        return NAME + "=" + token
                + "; Path=" + PATH
                + "; Max-Age=" + config.getRefreshCookieMaxAgeSeconds()
                + "; " + HTTP_ONLY
                + "; " + SAME_SITE
                + secureSuffix(config);
    }

    public static String clearHeader(GatewayConfig config) {
        return NAME + "=; Path=" + PATH
                + "; Max-Age=0"
                + "; Expires=Thu, 01 Jan 1970 00:00:00 GMT"
                + "; " + HTTP_ONLY
                + "; " + SAME_SITE
                + secureSuffix(config);
    }

    public static String setCookieHeader(String token, GatewayConfig config) {
        return HttpHeaders.SET_COOKIE;
    }

    private static String secureSuffix(GatewayConfig config) {
        return config.isRefreshCookieSecure() ? "; Secure" : "";
    }
}
