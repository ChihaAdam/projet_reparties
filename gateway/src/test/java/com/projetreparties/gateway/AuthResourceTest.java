package com.projetreparties.gateway;

import com.projetreparties.gateway.auth.RefreshCookie;
import com.projetreparties.gateway.config.GatewayConfig;
import com.projetreparties.gateway.dto.AuthResponse;
import com.projetreparties.gateway.dto.LoginRequest;
import com.projetreparties.gateway.dto.RegisterRequest;
import com.projetreparties.gateway.error.ApiException;
import com.projetreparties.gateway.error.ErrorCodes;
import com.projetreparties.gateway.resource.AuthResource;
import org.junit.jupiter.api.Test;

import javax.ws.rs.core.Response;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class AuthResourceTest {
    private final GatewayConfig config = new GatewayConfig(8080, "localhost", 1099,
            "corbaloc:iiop:localhost:2809/ModelService", "http://localhost:5173", 604800L, false);
    private final AuthResource resource = new AuthResource(new FakeAuthClient(), config);

    @Test
    void registerValideRenvoie201EtSession() {
        Response response = resource.register(request("alice", "alice@example.com", "motdepasse123"));

        assertEquals(201, response.getStatus());
        AuthResponse body = (AuthResponse) response.getEntity();
        assertEquals("signed-access-token", body.getAccessToken());
        String setCookie = response.getHeaderString("Set-Cookie");
        assertEquals(true, setCookie.contains(RefreshCookie.NAME + "=signed-refresh-token"));
        assertEquals(true, setCookie.contains("HttpOnly"));
        assertEquals(7L, body.getUserId());
        assertEquals("alice", body.getUsername());
    }

    @Test
    void registerRefuseUnNomTropCourt() {
        ApiException exception = assertThrows(ApiException.class,
                () -> resource.register(request("al", "alice@example.com", "motdepasse123")));

        assertEquals(400, exception.getStatus());
        assertEquals(ErrorCodes.VALIDATION_ERROR, exception.getCode());
    }

    @Test
    void registerRefuseUnEmailInvalide() {
        assertThrows(ApiException.class,
                () -> resource.register(request("alice", "alice.example.com", "motdepasse123")));
    }

    @Test
    void registerRefuseUnMotDePasseTropCourt() {
        assertThrows(ApiException.class,
                () -> resource.register(request("alice", "alice@example.com", "court")));
    }

    @Test
    void loginValideRenvoie200() {
        LoginRequest request = new LoginRequest();
        request.setEmail("alice@example.com");
        request.setPassword("motdepasse123");

        Response response = resource.login(request);
        assertEquals(200, response.getStatus());
        assertEquals(true, response.getHeaderString("Set-Cookie").contains(RefreshCookie.NAME + "=signed-refresh-token"));
    }

    @Test
    void refreshAvecCookieValideRenvoieNouveauAccessToken() {
        Response response = resource.refresh("signed-refresh-token");

        assertEquals(200, response.getStatus());
        AuthResponse body = (AuthResponse) response.getEntity();
        assertEquals("new-access-token", body.getAccessToken());
    }

    @Test
    void refreshInvalideNettoieLeCookie() {
        ApiException exception = assertThrows(ApiException.class, () -> resource.refresh(null));
        assertEquals(401, exception.getStatus());
    }

    @Test
    void logoutNettoieLeCookie() {
        Response response = resource.logout();
        assertEquals(204, response.getStatus());
        assertEquals(true, response.getHeaderString("Set-Cookie").contains("Max-Age=0"));
    }

    @Test
    void loginSansMotDePasseEstRejete() {
        LoginRequest request = new LoginRequest();
        request.setEmail("alice@example.com");

        assertThrows(ApiException.class, () -> resource.login(request));
    }

    private RegisterRequest request(String username, String email, String password) {
        RegisterRequest request = new RegisterRequest();
        request.setUsername(username);
        request.setEmail(email);
        request.setPassword(password);
        return request;
    }
}
