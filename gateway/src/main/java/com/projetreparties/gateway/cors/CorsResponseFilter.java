package com.projetreparties.gateway.cors;

import com.projetreparties.gateway.config.GatewayConfig;

import javax.inject.Inject;
import javax.ws.rs.container.ContainerRequestContext;
import javax.ws.rs.container.ContainerResponseContext;
import javax.ws.rs.container.ContainerResponseFilter;
import javax.ws.rs.ext.Provider;

@Provider
public class CorsResponseFilter implements ContainerResponseFilter {
    private final String allowedOrigin;

    @Inject
    public CorsResponseFilter(GatewayConfig config) {
        this(config.getCorsAllowedOrigin());
    }

    public CorsResponseFilter(String allowedOrigin) {
        this.allowedOrigin = allowedOrigin;
    }

    @Override
    public void filter(ContainerRequestContext requestContext, ContainerResponseContext responseContext) {
        String origin = requestContext.getHeaderString("Origin");
        if (!CorsSupport.isAllowed(allowedOrigin, origin)) {
            return;
        }
        responseContext.getHeaders().putSingle("Access-Control-Allow-Origin", CorsSupport.headerValue(allowedOrigin));
        responseContext.getHeaders().putSingle("Access-Control-Allow-Methods", CorsRequestFilter.ALLOWED_METHODS);
        responseContext.getHeaders().putSingle("Access-Control-Allow-Headers", CorsRequestFilter.ALLOWED_HEADERS);
        responseContext.getHeaders().putSingle("Access-Control-Allow-Credentials", "true");
    }
}
