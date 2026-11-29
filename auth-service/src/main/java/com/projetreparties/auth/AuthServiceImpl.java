package com.projetreparties.auth;

import com.projetreparties.auth.api.AuthException;
import com.projetreparties.auth.api.AuthService;
import com.projetreparties.auth.api.Session;
import com.projetreparties.auth.repository.DuplicateUserException;
import com.projetreparties.auth.repository.StoredUser;
import com.projetreparties.auth.repository.UserRepository;
import com.projetreparties.auth.security.PasswordHasher;
import com.projetreparties.auth.security.TokenService;

import java.sql.SQLException;
import java.util.Optional;

public final class AuthServiceImpl implements AuthService {
    private final UserRepository users;
    private final PasswordHasher passwordHasher;
    private final TokenService tokenService;

    public AuthServiceImpl(UserRepository users, PasswordHasher passwordHasher, TokenService tokenService) {
        this.users = users;
        this.passwordHasher = passwordHasher;
        this.tokenService = tokenService;
    }

    @Override
    public Session register(String username, String email, String password) throws AuthException {
        String validatedUsername = Validation.username(username);
        String validatedEmail = Validation.email(email);
        Validation.registrationPassword(password);
        try {
            long userId = users.insert(validatedUsername, validatedEmail, passwordHasher.hash(password));
            return new Session(
                    tokenService.issueAccessToken(userId, validatedUsername),
                    tokenService.issueRefreshToken(userId, validatedUsername),
                    userId,
                    validatedUsername
            );
        } catch (DuplicateUserException e) {
            if ("email".equals(e.getField())) {
                throw new AuthException("EMAIL_ALREADY_EXISTS", "Email déjà utilisé");
            }
            throw new AuthException("VALIDATION_ERROR", "Nom d'utilisateur déjà utilisé");
        } catch (SQLException e) {
            throw new AuthException("INTERNAL_ERROR", "Erreur interne du service d'authentification");
        }
    }

    @Override
    public Session login(String email, String password) throws AuthException {
        String validatedEmail = Validation.email(email);
        String validatedPassword = Validation.loginPassword(password);
        try {
            Optional<StoredUser> found = users.findByEmail(validatedEmail);
            if (!found.isPresent() || !passwordHasher.matches(validatedPassword, found.get().getPasswordHash())) {
                throw new AuthException("INVALID_CREDENTIALS", "Email ou mot de passe incorrect");
            }
            StoredUser user = found.get();
            return new Session(
                    tokenService.issueAccessToken(user.getId(), user.getUsername()),
                    tokenService.issueRefreshToken(user.getId(), user.getUsername()),
                    user.getId(),
                    user.getUsername()
            );
        } catch (SQLException e) {
            throw new AuthException("INTERNAL_ERROR", "Erreur interne du service d'authentification");
        }
    }

    @Override
    public Session refresh(String refreshToken) throws AuthException {
        TokenService.Identity identity = tokenService.verifyRefreshIdentity(refreshToken);
        return new Session(
                tokenService.issueAccessToken(identity.getUserId(), identity.getUsername()),
                refreshToken,
                identity.getUserId(),
                identity.getUsername()
        );
    }

    @Override
    public long verifyToken(String token) throws AuthException {
        return tokenService.verifyAccessToken(token);
    }
}
