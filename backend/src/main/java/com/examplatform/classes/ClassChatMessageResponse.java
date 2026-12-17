package com.examplatform.classes;

import java.time.Instant;

public record ClassChatMessageResponse(Long id, String senderName, String content, Instant createdAt) {}
