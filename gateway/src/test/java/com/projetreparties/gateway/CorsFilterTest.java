package com.projetreparties.gateway;

import com.projetreparties.gateway.cors.CorsRequestFilter;
import com.projetreparties.gateway.cors.CorsResponseFilter;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import javax.ws.rs.container.ContainerRequestContext;
import javax.ws.rs.container.ContainerResponseContext;
import javax.ws.rs.core.MultivaluedHashMap;
import javax.ws.rs.core.MultivaluedMap;
import javax.ws.rs.core.Response;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class CorsFilterTest {
    @Test
    void preflightAvecOrigineAutoriseeRenvoie204() {
        ContainerRequestContext requestContext = mock(ContainerRequestContext.class);
        when(requestContext.getMethod()).thenReturn("OPTIONS");
        when(requestContext.getHeaderString("Origin")).thenReturn("http://localhost:5173");

        new CorsRequestFilter("http://localhost:5173").filter(requestContext);

        ArgumentCaptor<Response> captor = ArgumentCaptor.forClass(Response.class);
        verify(requestContext).abortWith(captor.capture());
        assertEquals(204, captor.getValue().getStatus());
        assertEquals("http://localhost:5173", captor.getValue().getHeaderString("Access-Control-Allow-Origin"));
        assertEquals("GET, POST, OPTIONS", captor.getValue().getHeaderString("Access-Control-Allow-Methods"));
        assertEquals("true", captor.getValue().getHeaderString("Access-Control-Allow-Credentials"));
    }

    @Test
    void preflightAvecOrigineRefuseePasseLaMainALaChaine() {
        ContainerRequestContext requestContext = mock(ContainerRequestContext.class);
        when(requestContext.getMethod()).thenReturn("OPTIONS");
        when(requestContext.getHeaderString("Origin")).thenReturn("http://autre.example.com");

        new CorsRequestFilter("http://localhost:5173").filter(requestContext);

        verify(requestContext, never()).abortWith(any(Response.class));
    }

    @Test
    void reponseAvecOrigineAutoriseeContientLesEnTetesCors() {
        ContainerRequestContext requestContext = mock(ContainerRequestContext.class);
        when(requestContext.getHeaderString("Origin")).thenReturn("http://localhost:5173");
        ContainerResponseContext responseContext = mock(ContainerResponseContext.class);
        MultivaluedMap<String, Object> headers = new MultivaluedHashMap<String, Object>();
        when(responseContext.getHeaders()).thenReturn(headers);

        new CorsResponseFilter("http://localhost:5173").filter(requestContext, responseContext);

        assertEquals("http://localhost:5173", headers.getFirst("Access-Control-Allow-Origin"));
        assertEquals("Content-Type, Authorization", headers.getFirst("Access-Control-Allow-Headers"));
        assertEquals("true", headers.getFirst("Access-Control-Allow-Credentials"));
    }
}
