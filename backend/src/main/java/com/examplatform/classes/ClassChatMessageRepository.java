package com.examplatform.classes;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ClassChatMessageRepository extends JpaRepository<ClassChatMessage, Long> {
    @Query(value = """
            SELECT * FROM (
                SELECT * FROM class_chat_messages WHERE class_id = :classId
                ORDER BY created_at DESC, id DESC LIMIT 100
            ) recent ORDER BY created_at ASC, id ASC
            """, nativeQuery = true)
    List<ClassChatMessage> findRecentByClassId(@Param("classId") Long classId);
}
