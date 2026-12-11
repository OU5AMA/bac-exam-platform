package com.examplatform.progress;

import java.time.Instant;

public record ProgressRecordResponse(int unitNumber, String skill, int score, int maxScore, String activityId, Instant recordedAt) {
    public static ProgressRecordResponse from(UserProgress progress) {
        return new ProgressRecordResponse(
                progress.getUnitNumber(), progress.getSkill(), progress.getScore(), progress.getMaxScore(), progress.getActivityId(), progress.getRecordedAt());
    }
}
