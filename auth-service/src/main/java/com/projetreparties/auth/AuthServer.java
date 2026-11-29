package com.projetreparties.auth;

import com.projetreparties.auth.api.AuthService;
import com.projetreparties.auth.config.AuthConfig;
import com.projetreparties.auth.repository.ConnectionProvider;
import com.projetreparties.auth.repository.JdbcUserRepository;
import com.projetreparties.auth.security.PasswordHasher;
import com.projetreparties.auth.security.TokenService;

import java.rmi.RemoteException;
import java.rmi.registry.LocateRegistry;
import java.rmi.registry.Registry;
import java.rmi.server.UnicastRemoteObject;
import java.sql.Connection;
import java.sql.DriverManager;

public final class AuthServer {
    private AuthServer() {
    }

    public static void main(String[] args) {
        AuthConfig config = AuthConfig.fromEnvironment();
        System.setProperty("java.rmi.server.hostname", config.getRmiHost());
        ConnectionProvider connections = () -> DriverManager.getConnection(
                "jdbc:postgresql://" + config.getDbHost() + ":" + config.getDbPort() + "/" + config.getDbName(),
                config.getDbUser(),
                config.getDbPassword()
        );
        AuthServiceImpl implementation = new AuthServiceImpl(
                new JdbcUserRepository(connections),
                new PasswordHasher(config.getBcryptRounds()),
                new TokenService(config.getJwtSecret(), config.getJwtExpirationSeconds(),
                        config.getJwtRefreshExpirationSeconds())
        );
        try {
            Registry registry = LocateRegistry.createRegistry(config.getRmiPort());
            AuthService stub = (AuthService) UnicastRemoteObject.exportObject(implementation, 0);
            registry.rebind(AuthService.RMI_BINDING_NAME, stub);
            System.out.println("Auth Service prêt sur " + config.getRmiHost() + ":" + config.getRmiPort()
                    + " sous " + AuthService.RMI_BINDING_NAME);
        } catch (RemoteException e) {
            throw new IllegalStateException("Impossible de démarrer le service RMI", e);
        }
    }
}
