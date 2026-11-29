package com.projetreparties.auth.api;

import java.rmi.Remote;
import java.rmi.RemoteException;

public interface AuthService extends Remote {
    String RMI_BINDING_NAME = "AuthService";

    Session register(String username, String email, String password) throws RemoteException, AuthException;

    Session login(String email, String password) throws RemoteException, AuthException;

    Session refresh(String refreshToken) throws RemoteException, AuthException;

    long verifyToken(String token) throws RemoteException, AuthException;
}
