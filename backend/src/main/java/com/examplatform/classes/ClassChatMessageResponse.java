package com.examplatform.classes;

import java.time.Instant;

public record ClassChatMessageResponse(Long id, Long senderId, String senderName, String content, Instant createdAt) {}
