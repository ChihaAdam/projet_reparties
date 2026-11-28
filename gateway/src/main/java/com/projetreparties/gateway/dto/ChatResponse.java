package com.projetreparties.gateway.dto;

public final class ChatResponse {
    private final long id;
    private final String title;
    private final long createdAt;

    public ChatResponse(long id, String title, long createdAt) {
        this.id = id;
        this.title = title;
        this.createdAt = createdAt;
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
}
