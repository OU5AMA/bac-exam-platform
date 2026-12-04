package com.examplatform.progress;

import java.util.List;

public record ProgressAnalyticsResponse(
        List<SkillMastery> mastery,
        List<String> timelineLabels,
        List<ScoreSeries> timelineSeries) {

    public record SkillMastery(String skill, int percentage, int attempts) {}

    public record ScoreSeries(String label, List<Integer> scores) {}
}
