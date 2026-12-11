package com.examplatform.progress;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProgressSaveRequest(
        @Min(1) @Max(10) int unitNumber,
        @NotBlank @Size(max = 32) String skill,
        @Min(0) int score,
        @Min(1) int maxScore,
        @Size(max = 160) String activityId
) {
    public ProgressSaveRequest(int unitNumber, String skill, int score, int maxScore) {
        this(unitNumber, skill, score, maxScore, null);
    }
}
