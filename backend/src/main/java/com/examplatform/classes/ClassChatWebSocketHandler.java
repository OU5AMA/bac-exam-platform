package com.examplatform.classes;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import com.examplatform.common.exception.ResourceNotFoundException;
import org.springframework.stereotype.Component;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.security.Principal;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class ClassChatWebSocketHandler extends TextWebSocketHandler {
    private static final String CLASS_ID_ATTRIBUTE = "classId";
    private static final String USER_ID_ATTRIBUTE = "userId";

    private final ClassMemberRepository classMemberRepository;
    private final ClassService classService;
    private final ObjectMapper objectMapper;
    private final Map<Long, Set<WebSocketSession>> rooms = new ConcurrentHashMap<>();

    public ClassChatWebSocketHandler(
            ClassMemberRepository classMemberRepository,
            ClassService classService,
            ObjectMapper objectMapper
    ) {
        this.classMemberRepository = classMemberRepository;
        this.classService = classService;
        this.objectMapper = objectMapper;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws IOException {
        Principal principal = session.getPrincipal();
        Long userId;
        try {
            if (principal == null) throw new NumberFormatException();
            userId = Long.valueOf(principal.getName());
        } catch (NumberFormatException exception) {
            session.close(CloseStatus.NOT_ACCEPTABLE.withReason("Sign in to access class chat."));
            return;
        }

        ClassMember membership = classMemberRepository.findByUser_Id(userId).orElse(null);
        if (membership == null) {
            session.close(CloseStatus.NOT_ACCEPTABLE.withReason("Join a class to access its chat."));
            return;
        }

        Long classId = membership.getSchoolClass().getId();
        session.getAttributes().put(CLASS_ID_ATTRIBUTE, classId);
        session.getAttributes().put(USER_ID_ATTRIBUTE, userId);
        rooms.computeIfAbsent(classId, ignored -> ConcurrentHashMap.newKeySet()).add(session);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws IOException {
        Long classId = attributeLong(session, CLASS_ID_ATTRIBUTE);
        Long userId = attributeLong(session, USER_ID_ATTRIBUTE);
        if (classId == null || userId == null || !isCurrentMember(classId, userId)) {
            removeFromRoom(session, classId);
            session.close(CloseStatus.POLICY_VIOLATION.withReason("You are no longer a member of this class."));
            return;
        }

        try {
            JsonNode payload = objectMapper.readTree(message.getPayload());
            if (payload == null || !payload.isObject()) {
                sendError(session, "Send a valid chat action.");
                return;
            }
            JsonNode typeNode = payload.get("type");
            String type = typeNode == null || !typeNode.isTextual() ? "send" : typeNode.textValue();
            switch (type) {
                case "send" -> sendMessage(session, classId, userId, payload);
                case "edit" -> editMessage(session, classId, userId, payload);
                case "delete" -> deleteMessage(session, classId, userId, payload);
                case "typing" -> broadcastTyping(classId, userId, payload);
                default -> sendError(session, "That chat action is not supported.");
            }
        } catch (IllegalArgumentException | AccessDeniedException | ResourceNotFoundException exception) {
            sendError(session, exception.getMessage() == null ? "That chat action could not be completed." : exception.getMessage());
        } catch (IOException exception) {
            sendError(session, "The message could not be read or sent.");
        }
    }

    private void sendMessage(WebSocketSession session, Long classId, Long userId, JsonNode payload) throws IOException {
        JsonNode content = payload.get("content");
        if (content == null || !content.isTextual()) {
            sendError(session, "Send a message with a text content field.");
            return;
        }
        ClassChatMessageResponse saved = classService.sendChatMessage(userId, content.textValue());
        broadcast(classId, Map.of("type", "message", "message", saved));
    }

    private void editMessage(WebSocketSession session, Long classId, Long userId, JsonNode payload) throws IOException {
        Long messageId = messageId(payload);
        JsonNode content = payload.get("content");
        if (content == null || !content.isTextual()) {
            sendError(session, "Send the updated message text.");
            return;
        }
        ClassChatMessageResponse updated = classService.editChatMessage(userId, messageId, content.textValue());
        broadcast(classId, Map.of("type", "updated", "message", updated));
    }

    private void deleteMessage(WebSocketSession session, Long classId, Long userId, JsonNode payload) throws IOException {
        Long messageId = messageId(payload);
        classService.deleteChatMessage(userId, messageId);
        broadcast(classId, Map.of("type", "deleted", "messageId", messageId));
    }

    private void broadcastTyping(Long classId, Long userId, JsonNode payload) throws IOException {
        JsonNode activeNode = payload.get("active");
        if (activeNode == null || !activeNode.isBoolean()) return;
        broadcast(classId, Map.of(
                "type", "typing",
                "userId", userId,
                "senderName", classService.chatParticipantName(userId),
                "active", activeNode.booleanValue()
        ));
    }

    private Long messageId(JsonNode payload) {
        JsonNode id = payload.get("messageId");
        if (id == null || !id.isNumber() || id.longValue() <= 0) {
            throw new IllegalArgumentException("Choose a valid chat message.");
        }
        return id.longValue();
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        removeFromRoom(session, attributeLong(session, CLASS_ID_ATTRIBUTE));
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) throws Exception {
        removeFromRoom(session, attributeLong(session, CLASS_ID_ATTRIBUTE));
        if (session.isOpen()) session.close(CloseStatus.SERVER_ERROR);
    }

    private void broadcast(Long classId, Map<String, Object> event) throws IOException {
        String payload = objectMapper.writeValueAsString(event);
        Set<WebSocketSession> sessions = rooms.get(classId);
        if (sessions == null) return;
        for (WebSocketSession target : sessions) {
            Long userId = attributeLong(target, USER_ID_ATTRIBUTE);
            if (userId == null || !isCurrentMember(classId, userId)) {
                removeFromRoom(target, classId);
                closeQuietly(target, CloseStatus.POLICY_VIOLATION.withReason("You are no longer a class member."));
                continue;
            }
            if (target.isOpen()) {
                try {
                    synchronized (target) {
                        target.sendMessage(new TextMessage(payload));
                    }
                } catch (IOException exception) {
                    removeFromRoom(target, classId);
                    closeQuietly(target, CloseStatus.SERVER_ERROR);
                }
            }
        }
    }

    private boolean isCurrentMember(Long classId, Long userId) {
        return classMemberRepository.findByUser_Id(userId)
                .map(member -> member.getSchoolClass().getId().equals(classId))
                .orElse(false);
    }

    private void sendError(WebSocketSession session, String message) throws IOException {
        if (!session.isOpen()) return;
        String payload = objectMapper.writeValueAsString(Map.of("type", "error", "message", message));
        synchronized (session) {
            session.sendMessage(new TextMessage(payload));
        }
    }

    private void removeFromRoom(WebSocketSession session, Long classId) {
        if (classId == null) return;
        Set<WebSocketSession> sessions = rooms.get(classId);
        if (sessions != null) {
            sessions.remove(session);
            if (sessions.isEmpty()) rooms.remove(classId, sessions);
        }
    }

    private Long attributeLong(WebSocketSession session, String key) {
        Object value = session.getAttributes().get(key);
        return value instanceof Long id ? id : null;
    }

    private void closeQuietly(WebSocketSession session, CloseStatus status) {
        try {
            if (session.isOpen()) session.close(status);
        } catch (IOException ignored) {
            // The room entry has already been removed; the peer is disconnected.
        }
    }
}
