package com.examplatform.classes;

import com.examplatform.common.exception.DuplicateResourceException;
import com.examplatform.common.exception.ResourceNotFoundException;
import com.examplatform.user.User;
import com.examplatform.user.UserRole;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
public class ClassService {
    public static final int MAX_MEMBERS = 10;
    private static final String CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String LEADERBOARD_SQL = """
            SELECT c.id, c.name, c.join_code,
                   (SELECT COUNT(*) FROM class_members cm JOIN users u ON u.id = cm.user_id
                    WHERE cm.class_id = c.id AND u.role = 'STUDENT') AS member_count,
                   ((SELECT COALESCE(SUM(up.score), 0) FROM class_members cm
                     JOIN users u ON u.id = cm.user_id AND u.role = 'STUDENT'
                     LEFT JOIN user_progress up ON up.user_id = cm.user_id WHERE cm.class_id = c.id)
                    + (SELECT COALESCE(SUM(a.points_delta), 0) FROM class_members cm
                       JOIN users u ON u.id = cm.user_id AND u.role = 'STUDENT'
                       JOIN class_point_adjustments a ON a.user_id = cm.user_id AND a.class_id = cm.class_id
                       WHERE cm.class_id = c.id)) AS total_points
            FROM classes c
            ORDER BY total_points DESC, c.created_at ASC, c.id ASC
            """;
    private static final String CLASS_MEMBER_LEADERBOARD_SQL = """
            SELECT u.id, COALESCE(NULLIF(BTRIM(u.display_name), ''), u.username) AS name,
                   COALESCE((SELECT SUM(up.score) FROM user_progress up WHERE up.user_id = u.id), 0)
                   + COALESCE((SELECT SUM(a.points_delta) FROM class_point_adjustments a
                               WHERE a.user_id = u.id AND a.class_id = cm.class_id), 0) AS total_points,
                   cm.is_leader
            FROM class_members cm
            JOIN users u ON u.id = cm.user_id
            WHERE cm.class_id = ? AND u.role = 'STUDENT'
            ORDER BY total_points DESC, cm.joined_at ASC, u.id ASC
            LIMIT 10
            """;

    private final SchoolClassRepository schoolClassRepository;
    private final ClassMemberRepository classMemberRepository;
    private final JdbcTemplate jdbcTemplate;
    private final ClassPointAdjustmentRepository pointAdjustmentRepository;
    private final ClassChatMessageRepository chatMessageRepository;
    private final ClassLeaderRequestRepository leaderRequestRepository;

    public ClassService(SchoolClassRepository schoolClassRepository,
                        ClassMemberRepository classMemberRepository,
                        JdbcTemplate jdbcTemplate,
                        ClassPointAdjustmentRepository pointAdjustmentRepository,
                        ClassChatMessageRepository chatMessageRepository,
                        ClassLeaderRequestRepository leaderRequestRepository) {
        this.schoolClassRepository = schoolClassRepository;
        this.classMemberRepository = classMemberRepository;
        this.jdbcTemplate = jdbcTemplate;
        this.pointAdjustmentRepository = pointAdjustmentRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.leaderRequestRepository = leaderRequestRepository;
    }

    @Transactional
    public ClassSummaryResponse createClass(String name, User owner) {
        classMemberRepository.findByUser_Id(owner.getId()).ifPresent(existing -> {
            throw new DuplicateResourceException("You are already in a class. Leave it before creating a new one.");
        });

        String cleanName = name == null ? "" : name.trim();
        if (cleanName.isBlank() || cleanName.length() > 100) {
            throw new IllegalArgumentException("Class name must contain 1 to 100 characters.");
        }

        SchoolClass schoolClass = schoolClassRepository.save(new SchoolClass(cleanName, generateJoinCode(), owner));
        ClassMember creatorMembership = new ClassMember(schoolClass, owner);
        creatorMembership.setLeader(true);
        classMemberRepository.save(creatorMembership);
        if (owner.getRole() == UserRole.STUDENT) {
            pointAdjustmentRepository.save(new ClassPointAdjustment(owner, schoolClass, 10, "CLASS_JOIN"));
        }
        classMemberRepository.flush();
        return summaryFor(schoolClass.getId(), owner);
    }

    @Transactional
    public ClassSummaryResponse joinClass(String joinCode, User student) {
        String normalizedCode = normalizeJoinCode(joinCode);
        SchoolClass schoolClass = schoolClassRepository.findByJoinCodeForUpdate(normalizedCode)
                .orElseThrow(() -> new ResourceNotFoundException("That class code was not found."));

        Optional<ClassMember> existing = classMemberRepository.findByUser_Id(student.getId());
        if (existing.isPresent()) {
            if (existing.get().getSchoolClass().getId().equals(schoolClass.getId())) {
                return summaryFor(schoolClass.getId(), student);
            }
            throw new DuplicateResourceException("You are already in another class.");
        }

        if (student.getRole() == UserRole.STUDENT
                && classMemberRepository.countBySchoolClass_IdAndUser_Role(schoolClass.getId(), UserRole.STUDENT) >= MAX_MEMBERS) {
            throw new DuplicateResourceException("This class is full. Classes can have up to 10 students.");
        }

        ClassMember newMember = new ClassMember(schoolClass, student);
        if (student.getRole() == UserRole.STUDENT && classMemberRepository.countBySchoolClass_IdAndLeaderTrue(schoolClass.getId()) == 0) {
            newMember.setLeader(true);
        }
        classMemberRepository.save(newMember);
        if (student.getRole() == UserRole.STUDENT) {
            pointAdjustmentRepository.save(new ClassPointAdjustment(student, schoolClass, 10, "CLASS_JOIN"));
        }
        classMemberRepository.flush();
        return summaryFor(schoolClass.getId(), student);
    }

    @Transactional(readOnly = true)
    public LeaderboardResponse getLeaderboard(User user) {
        List<Standing> standings = allStandings();
        Long myClassId = classMemberRepository.findByUser_Id(user.getId())
                .map(member -> member.getSchoolClass().getId())
                .orElse(null);

        List<ClassLeaderboardEntry> topClasses = IntStream.range(0, standings.size())
                .mapToObj(index -> standings.get(index).toEntry(index + 1, standings.get(index).id().equals(myClassId)))
                .toList();
        ClassLeaderboardEntry myClass = IntStream.range(0, standings.size())
                .filter(index -> standings.get(index).id().equals(myClassId))
                .mapToObj(index -> standings.get(index).toEntry(index + 1, true))
                .findFirst()
                .orElse(null);
        List<ClassMemberLeaderboardEntry> classMembers = myClassId == null ? List.of()
                : jdbcTemplate.query(CLASS_MEMBER_LEADERBOARD_SQL, (result, row) -> new ClassMemberLeaderboardEntry(
                        row + 1,
                        result.getLong("id"),
                        result.getString("name"),
                        result.getLong("total_points"),
                        result.getLong("id") == user.getId(),
                        result.getBoolean("is_leader")
                ), myClassId);
        boolean currentUserLeader = classMemberRepository.findByUser_Id(user.getId()).map(ClassMember::isLeader).orElse(false);
        boolean currentUserHasPendingRequest = myClassId != null && leaderRequestRepository
                .findBySchoolClass_IdAndRequester_IdAndStatus(myClassId, user.getId(), LeaderRequestStatus.PENDING).isPresent();
        List<LeaderBadgeRequestResponse> pendingRequests = currentUserLeader && myClassId != null
                ? leaderRequestRepository.findBySchoolClass_IdAndStatusOrderByCreatedAtAsc(myClassId, LeaderRequestStatus.PENDING).stream()
                    .map(request -> new LeaderBadgeRequestResponse(request.getId(), request.getRequester().getId(),
                            request.getRequester().getDisplayName() == null || request.getRequester().getDisplayName().isBlank()
                                    ? request.getRequester().getUsername() : request.getRequester().getDisplayName(), request.getCreatedAt()))
                    .toList()
                : List.of();
        return new LeaderboardResponse(topClasses, myClass, classMembers, currentUserLeader, currentUserHasPendingRequest, pendingRequests);
    }

    @Transactional(readOnly = true)
    public ClassSummaryResponse getMyClass(User user) {
        Long classId = classMemberRepository.findByUser_Id(user.getId())
                .map(member -> member.getSchoolClass().getId())
                .orElse(null);
        if (classId == null) return null;

        List<Standing> standings = allStandings();
        for (int index = 0; index < standings.size(); index++) {
            if (standings.get(index).id().equals(classId)) {
                return toSummary(standings.get(index), index + 1, user);
            }
        }
        return null;
    }

    @Transactional
    public void assignLeader(Long userId, User currentUser) {
        Long classId = classMemberRepository.findByUser_Id(currentUser.getId())
                .map(member -> member.getSchoolClass().getId())
                .orElseThrow(() -> new ResourceNotFoundException("You are not in a class."));
        schoolClassRepository.findByIdForUpdate(classId)
                .orElseThrow(() -> new ResourceNotFoundException("Class not found."));
        ClassMember currentMembership = classMemberRepository.findByUser_IdAndSchoolClass_Id(currentUser.getId(), classId)
                .orElseThrow(() -> new ResourceNotFoundException("You are not in this class."));
        if (!currentMembership.isLeader()) {
            throw new DuplicateResourceException("Only the current class leader can assign the leader badge.");
        }
        ClassMember nextLeader = classMemberRepository.findByUser_IdAndSchoolClass_Id(userId, classId)
                .orElseThrow(() -> new ResourceNotFoundException("That student is not in your class."));
        if (nextLeader.getUser().getRole() != UserRole.STUDENT) {
            throw new IllegalArgumentException("The leader badge can only be assigned to a student.");
        }
        if (nextLeader.getId().equals(currentMembership.getId())) return;
        transferLeader(currentMembership, nextLeader);
        closePendingLeaderRequests(classId, userId);
    }

    @Transactional
    public void requestLeaderBadge(User user) {
        ClassMember membership = classMemberRepository.findByUser_Id(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Join a class before requesting the leader badge."));
        Long classId = membership.getSchoolClass().getId();
        schoolClassRepository.findByIdForUpdate(classId)
                .orElseThrow(() -> new ResourceNotFoundException("Class not found."));
        if (user.getRole() != UserRole.STUDENT) {
            throw new IllegalArgumentException("Only students can request the leader badge.");
        }
        if (membership.isLeader()) {
            throw new DuplicateResourceException("You already have the leader badge.");
        }
        if (leaderRequestRepository.findBySchoolClass_IdAndRequester_IdAndStatus(classId, user.getId(), LeaderRequestStatus.PENDING).isEmpty()) {
            leaderRequestRepository.save(new ClassLeaderRequest(membership.getSchoolClass(), user));
        }
    }

    @Transactional
    public void reviewLeaderBadgeRequest(Long requestId, boolean approve, User currentUser) {
        ClassMember currentMembership = classMemberRepository.findByUser_Id(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("You are not in a class."));
        Long classId = currentMembership.getSchoolClass().getId();
        schoolClassRepository.findByIdForUpdate(classId)
                .orElseThrow(() -> new ResourceNotFoundException("Class not found."));
        currentMembership = classMemberRepository.findByUser_IdAndSchoolClass_Id(currentUser.getId(), classId)
                .orElseThrow(() -> new ResourceNotFoundException("You are not in this class."));
        if (!currentMembership.isLeader()) {
            throw new DuplicateResourceException("Only the current class leader can review badge requests.");
        }
        ClassLeaderRequest request = leaderRequestRepository.findByIdAndSchoolClass_IdAndStatus(requestId, classId, LeaderRequestStatus.PENDING)
                .orElseThrow(() -> new ResourceNotFoundException("That pending badge request was not found."));
        request.setStatus(approve ? LeaderRequestStatus.APPROVED : LeaderRequestStatus.DECLINED);
        request.setReviewedAt(java.time.Instant.now());
        if (approve) {
            ClassMember nextLeader = classMemberRepository.findByUser_IdAndSchoolClass_Id(request.getRequester().getId(), classId)
                    .orElseThrow(() -> new ResourceNotFoundException("The requesting student is no longer in this class."));
            if (nextLeader.getUser().getRole() != UserRole.STUDENT) {
                throw new IllegalArgumentException("The leader badge can only be assigned to a student.");
            }
            transferLeader(currentMembership, nextLeader);
            closePendingLeaderRequests(classId, request.getRequester().getId());
        } else {
            leaderRequestRepository.save(request);
        }
    }

    private void transferLeader(ClassMember currentMembership, ClassMember nextLeader) {
        currentMembership.setLeader(false);
        classMemberRepository.flush();
        nextLeader.setLeader(true);
        classMemberRepository.save(nextLeader);
    }

    private void closePendingLeaderRequests(Long classId, Long approvedUserId) {
        List<ClassLeaderRequest> pending = leaderRequestRepository.findBySchoolClass_IdAndStatusOrderByCreatedAtAsc(classId, LeaderRequestStatus.PENDING);
        pending.forEach(request -> {
            request.setStatus(request.getRequester().getId().equals(approvedUserId) ? LeaderRequestStatus.APPROVED : LeaderRequestStatus.DECLINED);
            request.setReviewedAt(java.time.Instant.now());
        });
        leaderRequestRepository.saveAll(pending);
    }

    @Transactional
    public void leaveClass(User user) {
        ClassMember membership = classMemberRepository.findByUser_Id(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("You are not in a class."));
        SchoolClass schoolClass = schoolClassRepository.findByIdForUpdate(membership.getSchoolClass().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Class not found."));
        if (user.getRole() == UserRole.STUDENT) {
            pointAdjustmentRepository.save(new ClassPointAdjustment(user, schoolClass, -10, "CLASS_LEAVE"));
        }
        boolean wasLeader = membership.isLeader();
        membership.setLeader(false);
        classMemberRepository.flush();
        classMemberRepository.delete(membership);
        classMemberRepository.flush();
        if (wasLeader) {
            classMemberRepository.findBySchoolClass_IdOrderByJoinedAtAsc(schoolClass.getId()).stream()
                    .filter(member -> member.getUser().getRole() == UserRole.STUDENT)
                    .findFirst()
                    .ifPresent(next -> {
                        next.setLeader(true);
                        classMemberRepository.save(next);
                    });
        }
    }

    @Transactional(readOnly = true)
    public ClassChatResponse getChat(User user) {
        ClassMember membership = classMemberRepository.findByUser_Id(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Join a class to access its chat."));
        List<ClassChatMessageResponse> messages = chatMessageRepository.findRecentByClassId(membership.getSchoolClass().getId()).stream()
                .map(this::chatMessageResponse)
                .toList();
        return new ClassChatResponse(messages);
    }

    @Transactional(readOnly = true)
    public String chatParticipantName(Long userId) {
        User user = classMemberRepository.findByUser_Id(userId)
                .map(ClassMember::getUser)
                .orElseThrow(() -> new ResourceNotFoundException("Join a class to access its chat."));
        return user.getDisplayName() == null || user.getDisplayName().isBlank()
                ? user.getUsername()
                : user.getDisplayName().trim();
    }

    @Transactional
    public ClassChatMessageResponse sendChatMessage(Long userId, String content) {
        ClassMember membership = classMemberRepository.findByUser_Id(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Join a class to send messages."));
        String cleanContent = content == null ? "" : content.trim();
        if (cleanContent.isBlank() || cleanContent.length() > 500) {
            throw new IllegalArgumentException("Messages must contain 1 to 500 characters.");
        }
        User user = membership.getUser();
        ClassChatMessage saved = chatMessageRepository.saveAndFlush(new ClassChatMessage(membership.getSchoolClass(), user, cleanContent));
        return chatMessageResponse(saved);
    }

    @Transactional
    public ClassChatMessageResponse editChatMessage(Long userId, Long messageId, String content) {
        ClassMember membership = requireChatMembership(userId);
        ClassChatMessage message = requireOwnedChatMessage(messageId, userId, membership.getSchoolClass().getId());
        String cleanContent = content == null ? "" : content.trim();
        if (cleanContent.isBlank() || cleanContent.length() > 500) {
            throw new IllegalArgumentException("Messages must contain 1 to 500 characters.");
        }
        message.setContent(cleanContent);
        return chatMessageResponse(chatMessageRepository.saveAndFlush(message));
    }

    @Transactional
    public void deleteChatMessage(Long userId, Long messageId) {
        ClassMember membership = requireChatMembership(userId);
        ClassChatMessage message = requireOwnedChatMessage(messageId, userId, membership.getSchoolClass().getId());
        chatMessageRepository.delete(message);
    }

    private ClassMember requireChatMembership(Long userId) {
        return classMemberRepository.findByUser_Id(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Join a class to manage chat messages."));
    }

    private ClassChatMessage requireOwnedChatMessage(Long messageId, Long userId, Long classId) {
        ClassChatMessage message = chatMessageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("That chat message was not found."));
        if (!message.getSchoolClass().getId().equals(classId)) {
            throw new ResourceNotFoundException("That chat message was not found.");
        }
        if (!message.getSender().getId().equals(userId)) {
            throw new AccessDeniedException("You can only change or delete your own messages.");
        }
        return message;
    }

    private ClassChatMessageResponse chatMessageResponse(ClassChatMessage message) {
        User sender = message.getSender();
        String senderName = sender.getDisplayName() == null || sender.getDisplayName().isBlank()
                ? sender.getUsername() : sender.getDisplayName();
        return new ClassChatMessageResponse(message.getId(), sender.getId(), senderName,
                message.getContent(), message.getCreatedAt());
    }

    private ClassSummaryResponse summaryFor(Long classId, User currentUser) {
        List<Standing> standings = allStandings();
        for (int index = 0; index < standings.size(); index++) {
            Standing standing = standings.get(index);
            if (standing.id().equals(classId)) {
                return toSummary(standing, index + 1, currentUser);
            }
        }
        throw new ResourceNotFoundException("Class details could not be loaded.");
    }

    private ClassSummaryResponse toSummary(Standing standing, int rank, User currentUser) {
        List<ClassMember> members = classMemberRepository.findBySchoolClass_IdOrderByJoinedAtAsc(standing.id());
        List<ClassMemberSummary> memberSummaries = members.stream()
                .map(member -> new ClassMemberSummary(member.getUser().getId(), member.getUser().getUsername(),
                        member.getUser().getDisplayName(), member.getUser().getRole() == UserRole.STUDENT, member.isLeader()))
                .toList();
        boolean currentUserLeader = members.stream()
                .anyMatch(member -> member.getUser().getId().equals(currentUser.getId()) && member.isLeader());
        return new ClassSummaryResponse(standing.id(), standing.name(), standing.joinCode(), standing.memberCount(), MAX_MEMBERS,
                standing.totalPoints(), rank, currentUserLeader, currentUser.getRole() == UserRole.STUDENT, memberSummaries);
    }

    private List<Standing> allStandings() {
        return jdbcTemplate.query(LEADERBOARD_SQL, (result, row) -> new Standing(
                result.getLong("id"),
                result.getString("name"),
                result.getString("join_code"),
                result.getInt("member_count"),
                result.getLong("total_points")
        ));
    }

    private String generateJoinCode() {
        for (int attempt = 0; attempt < 10; attempt++) {
            String raw = RANDOM.ints(6, 0, CODE_ALPHABET.length())
                    .mapToObj(CODE_ALPHABET::charAt)
                    .map(String::valueOf)
                    .collect(Collectors.joining());
            String code = raw.substring(0, 3) + "-" + raw.substring(3);
            if (!schoolClassRepository.existsByJoinCode(code)) return code;
        }
        throw new IllegalStateException("Could not generate a unique class code. Please try again.");
    }

    private String normalizeJoinCode(String value) {
        String raw = value == null ? "" : value.replaceAll("[^A-Za-z0-9]", "").toUpperCase();
        if (raw.length() != 6) throw new IllegalArgumentException("Enter the 6-character class code.");
        return raw.substring(0, 3) + "-" + raw.substring(3);
    }

    private record Standing(Long id, String name, String joinCode, int memberCount, long totalPoints) {
        ClassLeaderboardEntry toEntry(int rank, boolean currentClass) {
            return new ClassLeaderboardEntry(id, name, memberCount, totalPoints, rank, currentClass);
        }
    }
}
