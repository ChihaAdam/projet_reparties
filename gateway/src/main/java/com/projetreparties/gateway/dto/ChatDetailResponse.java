package com.projetreparties.gateway.dto;

import java.util.List;

public final class ChatDetailResponse {
    private final long id;
    private final String title;
    private final long createdAt;
    private final List<MessageResponse> messages;

    public ChatDetailResponse(long id, String title, long createdAt, List<MessageResponse> messages) {
        this.id = id;
        this.title = title;
        this.createdAt = createdAt;
        this.messages = messages;
    }

    public long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public long getCreatedAt() {
        return createdAt;
    }

    public List<MessageResponse> getMessages() {
        return messages;
    }
}
