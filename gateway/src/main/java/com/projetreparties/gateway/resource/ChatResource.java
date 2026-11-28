package com.projetreparties.gateway.resource;

import com.projetreparties.gateway.auth.Authenticated;
import com.projetreparties.gateway.clients.ModelClient;
import com.projetreparties.gateway.dto.ChatDetailResponse;
import com.projetreparties.gateway.dto.ChatResponse;
import com.projetreparties.gateway.dto.CreateChatRequest;
import com.projetreparties.gateway.dto.MessageRequest;
import com.projetreparties.gateway.dto.MessageResponse;
import com.projetreparties.gateway.error.ApiException;
import com.projetreparties.gateway.error.ErrorCodes;

import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.PathParam;
import javax.ws.rs.Produces;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import javax.ws.rs.core.SecurityContext;
import java.security.Principal;
import java.util.List;

@Path("/api/chats")
@Authenticated
@Produces("application/json; charset=UTF-8")
@Consumes(MediaType.APPLICATION_JSON)
public class ChatResource {
    private static final String DEFAULT_TITLE = "Nouveau chat";

    private final ModelClient modelClient;

    @Inject
    public ChatResource(ModelClient modelClient) {
        this.modelClient = modelClient;
    }

    @GET
    public List<ChatResponse> listChats(@Context SecurityContext securityContext) {
        return modelClient.listChats(userId(securityContext));
    }

    @POST
    public Response createChat(CreateChatRequest request, @Context SecurityContext securityContext) {
        String title = request == null || request.getTitle() == null || request.getTitle().trim().isEmpty()
                ? DEFAULT_TITLE
                : request.getTitle().trim();
        ChatResponse chat = modelClient.createChat(userId(securityContext), title);
        return Response.status(Response.Status.CREATED).entity(chat).build();
    }

    @GET
    @Path("/{chatId}")
    public ChatDetailResponse getChat(@PathParam("chatId") String chatId,
                                      @Context SecurityContext securityContext) {
        return modelClient.getChat(userId(securityContext), parseChatId(chatId));
    }

    @POST
    @Path("/{chatId}/messages")
    public Response sendMessage(@PathParam("chatId") String chatId,
                                MessageRequest request,
                                @Context SecurityContext securityContext) {
        long parsedChatId = parseChatId(chatId);
        String content = request == null ? null : request.getContent();
        if (content == null || content.trim().isEmpty()) {
            throw ApiException.validation("Le contenu du message ne peut pas être vide");
        }
        MessageResponse message = modelClient.sendMessage(userId(securityContext), parsedChatId, content);
        return Response.status(Response.Status.CREATED).entity(message).build();
    }

    private long parseChatId(String chatId) {
        try {
            long parsed = Long.parseLong(chatId);
            if (parsed <= 0) {
                throw new NumberFormatException();
            }
            return parsed;
        } catch (NumberFormatException exception) {
            throw ApiException.validation("L'identifiant du chat n'est pas valide");
        }
    }

    private long userId(SecurityContext securityContext) {
        Principal principal = securityContext == null ? null : securityContext.getUserPrincipal();
        if (principal == null) {
            throw new ApiException(401, ErrorCodes.INVALID_TOKEN, "Token manquant ou invalide");
        }
        try {
            return Long.parseLong(principal.getName());
        } catch (NumberFormatException exception) {
            throw new ApiException(401, ErrorCodes.INVALID_TOKEN, "Token manquant ou invalide");
        }
    }
}
