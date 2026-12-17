package com.examplatform.classes;

import java.util.List;

public record ClassSummaryResponse(
        Long id,
        String name,
        String joinCode,
        int memberCount,
        int maxMembers,
        long totalPoints,
        int rank,
        boolean currentUserLeader,
        boolean currentUserStudent,
        List<ClassMemberSummary> members
) {}
