package com.projetreparties.gateway;

import com.projetreparties.gateway.auth.AuthFilter;
import com.projetreparties.gateway.dto.ErrorResponse;
import com.projetreparties.gateway.error.ApiExceptionMapper;
import com.projetreparties.gateway.error.ErrorCodes;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import javax.ws.rs.container.ContainerRequestContext;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import javax.ws.rs.core.SecurityContext;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class AuthFilterTest {
    private ContainerRequestContext requestContext;
    private AuthFilter filter;

    @BeforeEach
    void setUp() {
        requestContext = mock(ContainerRequestContext.class);
        filter = new AuthFilter(new FakeAuthClient(), new ApiExceptionMapper());
    }

    @Test
    void tokenValideDefinitLePrincipal() {
        when(requestContext.getHeaderString(HttpHeaders.AUTHORIZATION)).thenReturn("Bearer valid-token");

        filter.filter(requestContext);

        ArgumentCaptor<SecurityContext> captor = ArgumentCaptor.forClass(SecurityContext.class);
        verify(requestContext).setSecurityContext(captor.capture());
        assertEquals("7", captor.getValue().getUserPrincipal().getName());
        verify(requestContext, never()).abortWith(any(Response.class));
    }

    @Test
    void tokenAbsentEstRejete() {
        filter.filter(requestContext);

        assertAbortedWith(ErrorCodes.INVALID_TOKEN);
    }

    @Test
    void tokenExpiredEstTransmisTelQuel() {
        when(requestContext.getHeaderString(HttpHeaders.AUTHORIZATION)).thenReturn("Bearer expired-token");

        filter.filter(requestContext);

        assertAbortedWith(ErrorCodes.TOKEN_EXPIRED);
    }

    @Test
    void enteteSansBearerEstRejete() {
        when(requestContext.getHeaderString(HttpHeaders.AUTHORIZATION)).thenReturn("valid-token");

        filter.filter(requestContext);

        assertAbortedWith(ErrorCodes.INVALID_TOKEN);
    }

    private void assertAbortedWith(String expectedCode) {
        ArgumentCaptor<Response> captor = ArgumentCaptor.forClass(Response.class);
        verify(requestContext).abortWith(captor.capture());
        Response response = captor.getValue();
        assertEquals(401, response.getStatus());
        ErrorResponse body = (ErrorResponse) response.getEntity();
        assertNotNull(body);
        assertEquals(expectedCode, body.getError().getCode());
    }
}
