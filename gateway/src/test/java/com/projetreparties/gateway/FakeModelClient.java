package com.projetreparties.gateway;

import com.projetreparties.gateway.clients.ModelClient;
import com.projetreparties.gateway.dto.ChatDetailResponse;
import com.projetreparties.gateway.dto.ChatResponse;
import com.projetreparties.gateway.dto.MessageResponse;

import java.util.Arrays;
import java.util.List;

final class FakeModelClient implements ModelClient {
    private final ChatResponse chat = new ChatResponse(3L, "Nouveau chat", 1000L);
    private final MessageResponse message = new MessageResponse(12L, "assistant", "Bonjour !", 2000L);

    long userId;
    long chatId;
    String title;
    String content;

    @Override
    public ChatResponse createChat(long userId, String title) {
        this.userId = userId;
        this.title = title;
        return chat;
    }

    @Override
    public List<ChatResponse> listChats(long userId) {
        this.userId = userId;
        return Arrays.asList(chat);
    }

    @Override
    public ChatDetailResponse getChat(long userId, long chatId) {
        this.userId = userId;
        this.chatId = chatId;
        return new ChatDetailResponse(chat.getId(), chat.getTitle(), chat.getCreatedAt(), Arrays.asList(message));
    }

    @Override
    public MessageResponse sendMessage(long userId, long chatId, String content) {
        this.userId = userId;
        this.chatId = chatId;
        this.content = content;
        return message;
    }
}
