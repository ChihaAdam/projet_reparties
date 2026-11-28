package com.projetreparties.gateway.dto;

public final class MessageResponse {
    private final long id;
    private final String author;
    private final String content;
    private final long createdAt;

    public MessageResponse(long id, String author, String content, long createdAt) {
        this.id = id;
        this.author = author;
        this.content = content;
        this.createdAt = createdAt;
    }

    public long getId() {
        return id;
    }

    public String getAuthor() {
        return author;
    }

    public String getContent() {
        return content;
    }

    public long getCreatedAt() {
        return createdAt;
    }
}
