package com.projetreparties.gateway;

import com.projetreparties.gateway.dto.ChatDetailResponse;
import com.projetreparties.gateway.dto.MessageRequest;
import com.projetreparties.gateway.dto.MessageResponse;
import com.projetreparties.gateway.error.ApiException;
import com.projetreparties.gateway.error.ErrorCodes;
import com.projetreparties.gateway.resource.ChatResource;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import javax.ws.rs.core.Response;
import javax.ws.rs.core.SecurityContext;
import java.security.Principal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ChatResourceTest {
    private final FakeModelClient modelClient = new FakeModelClient();
    private final ChatResource resource = new ChatResource(modelClient);
    private SecurityContext securityContext;

    @BeforeEach
    void setUp() {
        Principal principal = mock(Principal.class);
        when(principal.getName()).thenReturn("7");
        securityContext = mock(SecurityContext.class);
        when(securityContext.getUserPrincipal()).thenReturn(principal);
    }

    @Test
    void listChatsTransmetLIdentifiantUtilisateur() {
        assertEquals(1, resource.listChats(securityContext).size());
        assertEquals(7L, modelClient.userId);
    }

    @Test
    void startChatCreeLeChatAvecLePremierMessage() {
        MessageRequest request = new MessageRequest();
        request.setContent(" Bonjour ");

        Response response = resource.startChat(request, securityContext);

        assertEquals(201, response.getStatus());
        ChatDetailResponse body = (ChatDetailResponse) response.getEntity();
        assertEquals("Titre généré", body.getTitle());
        assertEquals(1, body.getMessages().size());
        assertEquals("Bonjour", modelClient.firstMessageContent);
        assertEquals(7L, modelClient.userId);
    }

    @Test
    void startChatRefuseUnContenuVide() {
        MessageRequest request = new MessageRequest();
        request.setContent("   ");

        assertThrows(ApiException.class, () -> resource.startChat(request, securityContext));
    }

    @Test
    void getChatTransmetLesDeuxIdentifiants() {
        ChatDetailResponse detail = resource.getChat("12", securityContext);

        assertEquals(1, detail.getMessages().size());
        assertEquals(7L, modelClient.userId);
        assertEquals(12L, modelClient.chatId);
    }

    @Test
    void getChatRefuseUnIdentifiantNonNumerique() {
        ApiException exception = assertThrows(ApiException.class,
                () -> resource.getChat("abc", securityContext));

        assertEquals(400, exception.getStatus());
        assertEquals(ErrorCodes.VALIDATION_ERROR, exception.getCode());
    }

    @Test
    void sendMessageRenvoieLaReponseDuModele() {
        MessageRequest request = new MessageRequest();
        request.setContent("Bonjour");

        Response response = resource.sendMessage("12", request, securityContext);

        assertEquals(201, response.getStatus());
        MessageResponse body = (MessageResponse) response.getEntity();
        assertEquals("assistant", body.getAuthor());
        assertEquals("Bonjour", modelClient.content);
        assertEquals(12L, modelClient.chatId);
    }

    @Test
    void sendMessageRefuseUnContenuVide() {
        MessageRequest request = new MessageRequest();
        request.setContent("   ");

        assertThrows(ApiException.class, () -> resource.sendMessage("12", request, securityContext));
    }
}
