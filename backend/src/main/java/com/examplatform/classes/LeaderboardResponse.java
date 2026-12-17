package com.examplatform.classes;

import java.util.List;

public record LeaderboardResponse(
        List<ClassLeaderboardEntry> topClasses,
        ClassLeaderboardEntry myClass,
        List<ClassMemberLeaderboardEntry> classMembers,
        boolean currentUserLeader,
        boolean currentUserHasPendingLeaderRequest,
        List<LeaderBadgeRequestResponse> pendingLeaderRequests
) {}
