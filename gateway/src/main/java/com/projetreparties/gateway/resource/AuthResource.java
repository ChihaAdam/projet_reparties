package com.projetreparties.gateway.resource;

import com.projetreparties.auth.api.Session;
import com.projetreparties.gateway.clients.AuthClient;
import com.projetreparties.gateway.dto.AuthResponse;
import com.projetreparties.gateway.dto.LoginRequest;
import com.projetreparties.gateway.dto.RegisterRequest;
import com.projetreparties.gateway.error.ApiException;

import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import java.util.regex.Pattern;

@Path("/api/auth")
@Produces("application/json; charset=UTF-8")
@Consumes(MediaType.APPLICATION_JSON)
public class AuthResource {
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final AuthClient authClient;

    @Inject
    public AuthResource(AuthClient authClient) {
        this.authClient = authClient;
    }

    @POST
    @Path("/register")
    public Response register(RegisterRequest request) {
        if (request == null) {
            throw ApiException.validation("Corps de requête manquant");
        }
        String username = request.getUsername() == null ? "" : request.getUsername().trim();
        String email = request.getEmail() == null ? "" : request.getEmail().trim();
        String password = request.getPassword();
        if (username.length() < 3 || username.length() > 50) {
            throw ApiException.validation("Le nom d'utilisateur doit contenir entre 3 et 50 caractères");
        }
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw ApiException.validation("L'email n'est pas valide");
        }
        if (password == null || password.length() < 8) {
            throw ApiException.validation("Le mot de passe doit contenir au moins 8 caractères");
        }
        Session session = authClient.register(username, email, password);
        return Response.status(Response.Status.CREATED).entity(toResponse(session)).build();
    }

    @POST
    @Path("/login")
    public Response login(LoginRequest request) {
        if (request == null) {
            throw ApiException.validation("Corps de requête manquant");
        }
        String email = request.getEmail() == null ? "" : request.getEmail().trim();
        String password = request.getPassword();
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw ApiException.validation("L'email n'est pas valide");
        }
        if (password == null || password.isEmpty()) {
            throw ApiException.validation("Le mot de passe est obligatoire");
        }
        Session session = authClient.login(email, password);
        return Response.ok(toResponse(session)).build();
    }

    private AuthResponse toResponse(Session session) {
        return new AuthResponse(session.getToken(), session.getUserId(), session.getUsername());
    }
}
