package com.examplatform.progress;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface UserProgressRepository extends JpaRepository<UserProgress, Long> {
    List<UserProgress> findByUser_IdOrderByRecordedAtAsc(Long userId);

    @Query(value = "SELECT COALESCE(SUM(score), 0) FROM user_progress WHERE user_id = :userId", nativeQuery = true)
    Long sumScoresByUserId(@Param("userId") Long userId);

    List<UserProgress> findByUser_IdOrderByRecordedAtAsc(Long userId);
}
