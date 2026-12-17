package com.examplatform.classes;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ClassLeaderRequestRepository extends JpaRepository<ClassLeaderRequest, Long> {
    Optional<ClassLeaderRequest> findBySchoolClass_IdAndRequester_IdAndStatus(Long classId, Long requesterId, LeaderRequestStatus status);
    Optional<ClassLeaderRequest> findByIdAndSchoolClass_IdAndStatus(Long id, Long classId, LeaderRequestStatus status);
    List<ClassLeaderRequest> findBySchoolClass_IdAndStatusOrderByCreatedAtAsc(Long classId, LeaderRequestStatus status);
}
