package com.examplatform.progress;

import com.examplatform.classes.ClassMember;
import com.examplatform.classes.ClassMemberRepository;
import com.examplatform.user.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PointsService {
    private static final String CLASS_POINTS_SQL = """
            SELECT (SELECT COALESCE(SUM(up.score), 0) FROM class_members cm
             JOIN users u ON u.id = cm.user_id AND u.role = 'STUDENT'
             LEFT JOIN user_progress up ON up.user_id = cm.user_id WHERE cm.class_id = ?)
            + (SELECT COALESCE(SUM(a.points_delta), 0) FROM class_members cm
               JOIN users u ON u.id = cm.user_id AND u.role = 'STUDENT'
               JOIN class_point_adjustments a ON a.user_id = cm.user_id AND a.class_id = cm.class_id
               WHERE cm.class_id = ?)
            """;
    private static final String INDIVIDUAL_POINTS_SQL = """
            SELECT COALESCE((SELECT SUM(score) FROM user_progress WHERE user_id = ?), 0)
                 + COALESCE((SELECT SUM(points_delta) FROM class_point_adjustments WHERE user_id = ?), 0)
            """;

    private final ClassMemberRepository classMemberRepository;
    private final JdbcTemplate jdbcTemplate;

    public PointsService(
            ClassMemberRepository classMemberRepository,
            JdbcTemplate jdbcTemplate
    ) {
        this.classMemberRepository = classMemberRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(readOnly = true)
    public PointsResponse getPoints(User user) {
        Long points = jdbcTemplate.queryForObject(INDIVIDUAL_POINTS_SQL, Long.class, user.getId(), user.getId());
        long individualPoints = points == null ? 0L : points;
        return classMemberRepository.findByUser_Id(user.getId())
                .map(member -> classPointsFor(member, individualPoints))
                .orElseGet(() -> new PointsResponse(individualPoints, null, null));
    }

    private PointsResponse classPointsFor(ClassMember member, long individualPoints) {
        Long points = jdbcTemplate.queryForObject(CLASS_POINTS_SQL, Long.class, member.getSchoolClass().getId(), member.getSchoolClass().getId());
        return new PointsResponse(individualPoints, member.getSchoolClass().getName(), points == null ? 0L : points);
    }
}
