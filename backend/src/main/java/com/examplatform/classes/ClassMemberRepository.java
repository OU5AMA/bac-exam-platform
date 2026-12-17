package com.examplatform.classes;

import org.springframework.data.jpa.repository.JpaRepository;
import com.examplatform.user.UserRole;

import java.util.Optional;
import java.util.List;

public interface ClassMemberRepository extends JpaRepository<ClassMember, ClassMemberId> {
    Optional<ClassMember> findByUser_Id(Long userId);
    Optional<ClassMember> findByUser_IdAndSchoolClass_Id(Long userId, Long classId);
    long countBySchoolClass_Id(Long classId);
    long countBySchoolClass_IdAndUser_Role(Long classId, UserRole role);
    List<ClassMember> findBySchoolClass_IdOrderByJoinedAtAsc(Long classId);
    long countBySchoolClass_IdAndLeaderTrue(Long classId);
    boolean existsByUser_Id(Long userId);
}
