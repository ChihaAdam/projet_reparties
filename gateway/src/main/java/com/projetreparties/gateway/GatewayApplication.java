package com.projetreparties.gateway;

import com.projetreparties.gateway.auth.AuthFilter;
import com.projetreparties.gateway.clients.AuthClient;
import com.projetreparties.gateway.clients.ModelClient;
import com.projetreparties.gateway.config.GatewayConfig;
import com.projetreparties.gateway.cors.CorsRequestFilter;
import com.projetreparties.gateway.cors.CorsResponseFilter;
import com.projetreparties.gateway.error.ApiExceptionMapper;
import com.projetreparties.gateway.error.UnexpectedExceptionMapper;
import com.projetreparties.gateway.error.WebApplicationExceptionMapper;
import com.projetreparties.gateway.resource.AuthResource;
import com.projetreparties.gateway.resource.ChatResource;
import org.glassfish.jersey.jackson.JacksonFeature;
import org.glassfish.jersey.server.ResourceConfig;

import org.glassfish.jersey.internal.inject.AbstractBinder;

public final class GatewayApplication extends ResourceConfig {
    public GatewayApplication(GatewayConfig config, AuthClient authClient, ModelClient modelClient) {
        register(AuthResource.class);
        register(ChatResource.class);
        register(AuthFilter.class);
        register(CorsRequestFilter.class);
        register(CorsResponseFilter.class);
        register(ApiExceptionMapper.class);
        register(WebApplicationExceptionMapper.class);
        register(UnexpectedExceptionMapper.class);
        register(JacksonFeature.class);
        register(new AbstractBinder() {
            @Override
            protected void configure() {
                bind(config).to(GatewayConfig.class);
                bind(authClient).to(AuthClient.class);
                bind(modelClient).to(ModelClient.class);
            }
        });
    }
}
