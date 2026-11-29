package com.projetreparties.gateway;

import com.projetreparties.gateway.config.GatewayConfig;
import org.glassfish.grizzly.http.server.HttpServer;
import org.glassfish.jersey.grizzly2.httpserver.GrizzlyHttpServerFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.ServerSocket;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class GatewayHttpTest {
    static {
        System.setProperty("sun.net.http.allowRestrictedHeaders", "true");
    }

    private static HttpServer server;
    private static int port;

    @BeforeAll
    static void startServer() throws IOException {
        try (ServerSocket socket = new ServerSocket(0)) {
            port = socket.getLocalPort();
        }
        GatewayConfig config = new GatewayConfig(port, "localhost", 1099,
                "corbaloc:iiop:localhost:2809/ModelService", "http://localhost:5173");
        server = GrizzlyHttpServerFactory.createHttpServer(
                java.net.URI.create("http://127.0.0.1:" + port + "/"),
                new GatewayApplication(config, new FakeAuthClient(), new FakeModelClient()),
                false);
        server.start();
    }

    @AfterAll
    static void stopServer() {
        if (server != null) {
            server.shutdownNow();
        }
    }

    @Test
    void inscriptionRenvoieUneSessionAuFormatJson() throws IOException {
        HttpResult result = request("POST", "/api/auth/register",
                "{\"username\":\"alice\",\"email\":\"alice@example.com\",\"password\":\"motdepasse123\"}",
                Collections.<String, String>emptyMap());

        assertEquals(201, result.status);
        assertTrue(result.body.contains("\"token\":\"signed-token\""), result.body);
        assertTrue(result.body.contains("\"userId\":7"), result.body);
    }

    @Test
    void validationInvalideRenvoieLeFormatDErreur() throws IOException {
        HttpResult result = request("POST", "/api/auth/register",
                "{\"username\":\"al\",\"email\":\"alice@example.com\",\"password\":\"motdepasse123\"}",
                Collections.<String, String>emptyMap());

        assertEquals(400, result.status);
        assertTrue(result.body.contains("\"code\":\"VALIDATION_ERROR\""), result.body);
    }

    @Test
    void routeProteeSansTokenRenvoie401() throws IOException {
        HttpResult result = request("GET", "/api/chats", null, Collections.<String, String>emptyMap());

        assertEquals(401, result.status);
        assertTrue(result.body.contains("\"code\":\"INVALID_TOKEN\""), result.body);
    }

    @Test
    void routeProteeAvecTokenRenvoieLesChats() throws IOException {
        HttpResult result = request("GET", "/api/chats", null,
                Collections.singletonMap("Authorization", "Bearer valid-token"));

        assertEquals(200, result.status);
        assertTrue(result.body.contains("\"title\":\"Nouveau chat\""), result.body);
    }

    @Test
    void premierMessageCreeLeChatAvecUnTitreGenere() throws IOException {
        HttpResult result = request("POST", "/api/chats", "{\"content\":\"Bonjour\"}",
                Collections.singletonMap("Authorization", "Bearer valid-token"));

        assertEquals(201, result.status);
        assertTrue(result.body.contains("\"title\":\"Titre généré\""), result.body);
        assertTrue(result.body.contains("\"author\":\"assistant\""), result.body);
    }

    @Test
    void envoiDeMessageRenvoieLaReponseDuModele() throws IOException {
        HttpResult result = request("POST", "/api/chats/12/messages", "{\"content\":\"Bonjour\"}",
                Collections.singletonMap("Authorization", "Bearer valid-token"));

        assertEquals(201, result.status);
        assertTrue(result.body.contains("\"author\":\"assistant\""), result.body);
    }

    @Test
    void preflightCorsRenvoie204AvecLesEnTetes() throws IOException {
        HttpResult result = request("OPTIONS", "/api/chats", null,
                Collections.singletonMap("Origin", "http://localhost:5173"));

        assertEquals(204, result.status, result.headers.toString() + " / " + result.body);
        assertEquals("http://localhost:5173", result.headers.get("Access-Control-Allow-Origin"));
        assertEquals("GET, POST, OPTIONS", result.headers.get("Access-Control-Allow-Methods"));
    }

    private HttpResult request(String method, String path, String body, Map<String, String> headers)
            throws IOException {
        HttpURLConnection connection = (HttpURLConnection) new URL("http://127.0.0.1:" + port + path).openConnection();
        connection.setRequestMethod(method);
        if (body != null) {
            connection.setDoOutput(true);
            connection.setRequestProperty("Content-Type", "application/json");
        }
        for (Map.Entry<String, String> header : headers.entrySet()) {
            connection.setRequestProperty(header.getKey(), header.getValue());
        }
        if (body != null) {
            try (OutputStream output = connection.getOutputStream()) {
                output.write(body.getBytes(StandardCharsets.UTF_8));
            }
        }
        int status = connection.getResponseCode();
        InputStream stream = status < 400 ? connection.getInputStream() : connection.getErrorStream();
        String responseBody = stream == null ? "" : new String(readAll(stream), StandardCharsets.UTF_8);
        return new HttpResult(status, responseBody, connection.getHeaderFields());
    }

    private byte[] readAll(InputStream stream) throws IOException {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        byte[] chunk = new byte[4096];
        int length;
        while ((length = stream.read(chunk)) != -1) {
            buffer.write(chunk, 0, length);
        }
        return buffer.toByteArray();
    }

    private static final class HttpResult {
        private final int status;
        private final String body;
        private final Map<String, String> headers;

        private HttpResult(int status, String body, Map<String, java.util.List<String>> rawHeaders) {
            this.status = status;
            this.body = body;
            this.headers = new java.util.HashMap<String, String>();
            for (Map.Entry<String, java.util.List<String>> entry : rawHeaders.entrySet()) {
                if (entry.getKey() != null && entry.getValue() != null && !entry.getValue().isEmpty()) {
                    headers.put(entry.getKey(), entry.getValue().get(0));
                }
            }
        }
    }
}
