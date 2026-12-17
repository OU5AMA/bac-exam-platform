package com.examplatform.classes;

public record ClassMemberLeaderboardEntry(
        int rank,
        Long userId,
        String name,
        long totalPoints,
        boolean currentUser,
        boolean leader
) {}
