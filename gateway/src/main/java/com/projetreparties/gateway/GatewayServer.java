package com.projetreparties.gateway;

import com.projetreparties.gateway.clients.AuthClient;
import com.projetreparties.gateway.clients.CorbaModelClient;
import com.projetreparties.gateway.clients.ModelClient;
import com.projetreparties.gateway.clients.RmiAuthClient;
import com.projetreparties.gateway.config.GatewayConfig;
import org.glassfish.jersey.grizzly2.httpserver.GrizzlyHttpServerFactory;

import java.net.URI;

public final class GatewayServer {
    private GatewayServer() {
    }

    public static void main(String[] args) {
        GatewayConfig config = new GatewayConfig();
        AuthClient authClient = new RmiAuthClient(config);
        ModelClient modelClient = new CorbaModelClient(config);
        URI baseUri = URI.create("http://0.0.0.0:" + config.getPort() + "/");
        GrizzlyHttpServerFactory.createHttpServer(baseUri, new GatewayApplication(config, authClient, modelClient));
        System.out.println("Gateway disponible sur " + baseUri);
    }
}
