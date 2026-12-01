package com.examplatform.progress;

import java.util.Locale;

public enum ProgressSkill {
    VOCABULARY,
    GRAMMAR,
    READING,
    FUNCTION,
    WRITING,
    EXAM,
    DAILY_CHALLENGE,
    TENSES;

    public static ProgressSkill from(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Skill is required.");
        }
        try {
            return valueOf(value.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Skill must be Vocabulary, Grammar, Reading, Function, Writing, Exam, Daily Challenge, or Tenses.");
        }
    }
}
