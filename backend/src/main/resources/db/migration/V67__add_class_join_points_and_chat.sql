CREATE TABLE class_point_adjustments (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    class_id BIGINT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    points_delta INT NOT NULL CHECK (points_delta <> 0),
    reason VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_class_point_adjustments_user_id ON class_point_adjustments(user_id);
CREATE INDEX idx_class_point_adjustments_class_user ON class_point_adjustments(class_id, user_id);

INSERT INTO class_point_adjustments (user_id, class_id, points_delta, reason)
SELECT cm.user_id, cm.class_id, 10, 'CLASS_JOIN'
FROM class_members cm
JOIN users u ON u.id = cm.user_id
WHERE u.role = 'STUDENT';

CREATE TABLE class_chat_messages (
    id BIGSERIAL PRIMARY KEY,
    class_id BIGINT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    sender_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content VARCHAR(500) NOT NULL CHECK (length(trim(content)) > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_class_chat_messages_class_created ON class_chat_messages(class_id, created_at DESC, id DESC);
