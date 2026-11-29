package com.projetreparties.gateway.clients;

import com.projetreparties.gateway.dto.ChatDetailResponse;
import com.projetreparties.gateway.dto.ChatResponse;
import com.projetreparties.gateway.dto.MessageResponse;

import java.util.List;

public interface ModelClient {
    List<ChatResponse> listChats(long userId);

    ChatDetailResponse getChat(long userId, long chatId);

    ChatDetailResponse sendFirstMessage(long userId, String content);

    MessageResponse sendMessage(long userId, long chatId, String content);
}
