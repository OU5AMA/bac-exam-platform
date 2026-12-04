package com.examplatform.progress;

import com.examplatform.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class ProgressService {
    private static final List<String> SKILLS = List.of("Vocabulary", "Grammar", "Reading", "Function", "Writing");
    private static final DateTimeFormatter DAY_LABEL = DateTimeFormatter.ofPattern("MMM d", Locale.ENGLISH);
    private static final DateTimeFormatter MONTH_LABEL = DateTimeFormatter.ofPattern("MMM yy", Locale.ENGLISH);

    private final UserProgressRepository userProgressRepository;
    private final StreakService streakService;

    public ProgressService(UserProgressRepository userProgressRepository, StreakService streakService) {
        this.userProgressRepository = userProgressRepository;
        this.streakService = streakService;
    }

    @Transactional
    public ProgressSaveResponse saveProgress(User user, ProgressSaveRequest request) {
        if (request.score() > request.maxScore()) {
            throw new IllegalArgumentException("Score cannot be greater than maxScore.");
        }
        ProgressSkill.from(request.skill());
        streakService.recordActivity(user);
        UserProgress saved = userProgressRepository.save(new UserProgress(user, request));
        return new ProgressSaveResponse(saved.getId(), saved.getUnitNumber(), saved.getSkill(), saved.getScore(), saved.getMaxScore(), saved.getRecordedAt());
    }

    @Transactional(readOnly = true)
    public ProgressAnalyticsResponse getAnalytics(User user, Integer unitNumber, String range) {
        List<UserProgress> records = userProgressRepository.findByUser_IdOrderByRecordedAtAsc(user.getId()).stream()
            .filter(record -> unitNumber == null || record.getUnitNumber() == unitNumber)
            .filter(record -> skillLabel(record.getSkill()) != null)
            .toList();

        Map<String, Totals> masteryTotals = new LinkedHashMap<>();
        SKILLS.forEach(skill -> masteryTotals.put(skill, new Totals()));
        records.forEach(record -> masteryTotals.get(skillLabel(record.getSkill())).add(record));
        List<ProgressAnalyticsResponse.SkillMastery> mastery = SKILLS.stream().map(skill -> {
            Totals totals = masteryTotals.get(skill);
            int percentage = totals.maxScore == 0 ? 0 : (int) Math.round(totals.score * 100.0 / totals.maxScore);
            return new ProgressAnalyticsResponse.SkillMastery(skill, percentage, totals.attempts);
        }).toList();

        List<TimeBucket> buckets = makeBuckets(records, range);
        List<ProgressAnalyticsResponse.ScoreSeries> series = SKILLS.stream().map(skill -> {
            List<Integer> scores = buckets.stream().map(bucket -> {
                Totals totals = new Totals();
                records.stream()
                    .filter(record -> skill.equals(skillLabel(record.getSkill())))
                    .filter(record -> bucket.includes(record.getRecordedAt().atZone(ZoneOffset.UTC).toLocalDate()))
                    .forEach(totals::add);
                return totals.maxScore == 0 ? null : (int) Math.round(totals.score * 100.0 / totals.maxScore);
            }).toList();
            String chartLabel = skill.equals("Reading") ? "Reading Comprehension" : skill;
            return new ProgressAnalyticsResponse.ScoreSeries(chartLabel, scores);
        }).toList();

        return new ProgressAnalyticsResponse(mastery, buckets.stream().map(TimeBucket::label).toList(), series);
    }

    private List<TimeBucket> makeBuckets(List<UserProgress> records, String range) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        if (range.equals("week")) {
            return java.util.stream.IntStream.rangeClosed(0, 6)
                .mapToObj(offset -> {
                    LocalDate date = today.minusDays(6L - offset);
                    return new TimeBucket(date.format(DAY_LABEL), date, date.plusDays(1));
                }).toList();
        }
        if (range.equals("month")) {
            LocalDate start = today.minusDays(27);
            return java.util.stream.IntStream.range(0, 4)
                .mapToObj(index -> {
                    LocalDate bucketStart = start.plusDays(index * 7L);
                    return new TimeBucket("Week " + (index + 1), bucketStart, bucketStart.plusDays(7));
                }).toList();
        }
        if (records.isEmpty()) return List.of();

        YearMonth firstMonth = YearMonth.from(records.getFirst().getRecordedAt().atZone(ZoneOffset.UTC).toLocalDate());
        YearMonth lastMonth = YearMonth.from(today);
        List<TimeBucket> buckets = new ArrayList<>();
        for (YearMonth month = firstMonth; !month.isAfter(lastMonth); month = month.plusMonths(1)) {
            LocalDate start = month.atDay(1);
            buckets.add(new TimeBucket(month.format(MONTH_LABEL), start, start.plusMonths(1)));
        }
        return buckets;
    }

    private String skillLabel(String skill) {
        if (skill == null) return null;
        return switch (skill.trim().toUpperCase(Locale.ROOT)) {
            case "VOCABULARY" -> "Vocabulary";
            case "GRAMMAR", "TENSES" -> "Grammar";
            case "READING", "READING_COMPREHENSION" -> "Reading";
            case "FUNCTION" -> "Function";
            case "WRITING" -> "Writing";
            default -> null;
        };
    }

    private static final class Totals {
        private int score;
        private int maxScore;
        private int attempts;

        private void add(UserProgress record) {
            score += record.getScore();
            maxScore += record.getMaxScore();
            attempts++;
        }
    }

    private record TimeBucket(String label, LocalDate start, LocalDate end) {
        private boolean includes(LocalDate date) {
            return !date.isBefore(start) && date.isBefore(end);
        }
    }

    @Transactional(readOnly = true)
    public List<ProgressRecordResponse> getProgressHistory(User user) {
        return userProgressRepository.findByUser_IdOrderByRecordedAtAsc(user.getId()).stream()
                .map(ProgressRecordResponse::from)
                .toList();
    }
}
