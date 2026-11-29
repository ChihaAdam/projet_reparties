package com.projetreparties.gateway.cors;

import com.projetreparties.gateway.config.GatewayConfig;

import javax.inject.Inject;
import javax.ws.rs.container.ContainerRequestContext;
import javax.ws.rs.container.ContainerRequestFilter;
import javax.ws.rs.container.PreMatching;
import javax.ws.rs.core.Response;
import javax.ws.rs.ext.Provider;

@Provider
@PreMatching
public class CorsRequestFilter implements ContainerRequestFilter {
    static final String ALLOWED_METHODS = "GET, POST, OPTIONS";
    static final String ALLOWED_HEADERS = "Content-Type, Authorization";

    private final String allowedOrigin;

    @Inject
    public CorsRequestFilter(GatewayConfig config) {
        this(config.getCorsAllowedOrigin());
    }

    public CorsRequestFilter(String allowedOrigin) {
        this.allowedOrigin = allowedOrigin;
    }

    @Override
    public void filter(ContainerRequestContext requestContext) {
        String origin = requestContext.getHeaderString("Origin");
        if (!"OPTIONS".equals(requestContext.getMethod()) || !CorsSupport.isAllowed(allowedOrigin, origin)) {
            return;
        }
        requestContext.abortWith(Response.status(Response.Status.NO_CONTENT)
                .header("Access-Control-Allow-Origin", CorsSupport.headerValue(allowedOrigin))
                .header("Access-Control-Allow-Methods", ALLOWED_METHODS)
                .header("Access-Control-Allow-Headers", ALLOWED_HEADERS)
                .header("Access-Control-Allow-Credentials", "true")
                .header("Access-Control-Max-Age", "3600")
                .build());
    }
}
