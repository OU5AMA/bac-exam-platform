package com.examplatform.classes;

import java.time.Instant;

public record LeaderBadgeRequestResponse(Long id, Long userId, String name, Instant createdAt) {}
