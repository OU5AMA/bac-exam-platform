package com.examplatform.classes;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface SchoolClassRepository extends JpaRepository<SchoolClass, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select schoolClass from SchoolClass schoolClass where upper(schoolClass.joinCode) = upper(:joinCode)")
    Optional<SchoolClass> findByJoinCodeForUpdate(@Param("joinCode") String joinCode);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select schoolClass from SchoolClass schoolClass where schoolClass.id = :id")
    Optional<SchoolClass> findByIdForUpdate(@Param("id") Long id);
    boolean existsByJoinCode(String joinCode);
}
