package com.projetreparties.gateway.clients;

import com.projetreparties.auth.api.AuthException;
import com.projetreparties.auth.api.AuthService;
import com.projetreparties.auth.api.Session;
import com.projetreparties.gateway.config.GatewayConfig;
import com.projetreparties.gateway.error.ApiException;
import com.projetreparties.gateway.error.ErrorCodes;

import java.rmi.NotBoundException;
import java.rmi.RemoteException;
import java.rmi.registry.LocateRegistry;
import java.rmi.registry.Registry;

public final class RmiAuthClient implements AuthClient {
    private final String host;
    private final int port;
    private volatile AuthService remoteService;

    public RmiAuthClient(GatewayConfig config) {
        this(config.getAuthHost(), config.getAuthPort());
    }

    public RmiAuthClient(String host, int port) {
        this.host = host;
        this.port = port;
    }

    @Override
    public Session register(String username, String email, String password) {
        try {
            return service().register(username, email, password);
        } catch (AuthException exception) {
            throw ErrorCodes.auth(exception.getCode(), exception.getMessage());
        } catch (RemoteException exception) {
            throw unavailable();
        }
    }

    @Override
    public Session login(String email, String password) {
        try {
            return service().login(email, password);
        } catch (AuthException exception) {
            throw ErrorCodes.auth(exception.getCode(), exception.getMessage());
        } catch (RemoteException exception) {
            throw unavailable();
        }
    }

    @Override
    public Session refresh(String refreshToken) {
        try {
            return service().refresh(refreshToken);
        } catch (AuthException exception) {
            throw ErrorCodes.auth(exception.getCode(), exception.getMessage());
        } catch (RemoteException exception) {
            throw unavailable();
        }
    }

    @Override
    public long verifyToken(String token) {
        try {
            return service().verifyToken(token);
        } catch (AuthException exception) {
            throw ErrorCodes.auth(exception.getCode(), exception.getMessage());
        } catch (RemoteException exception) {
            throw unavailable();
        }
    }

    private AuthService service() {
        AuthService result = remoteService;
        if (result == null) {
            synchronized (this) {
                result = remoteService;
                if (result == null) {
                    try {
                        Registry registry = LocateRegistry.getRegistry(host, port);
                        result = (AuthService) registry.lookup(AuthService.RMI_BINDING_NAME);
                        remoteService = result;
                    } catch (RemoteException | NotBoundException | ClassCastException exception) {
                        throw unavailable();
                    }
                }
            }
        }
        return result;
    }

    private ApiException unavailable() {
        return ApiException.internal("Service d'authentification indisponible");
    }
}
